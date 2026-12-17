<?php

namespace App\Console\Commands;

use App\Models\Accommodation;
use App\Models\Guide;
use App\Models\Image;
use App\Models\Location;
use App\Models\Restaurant;
use App\Models\Shop;
use App\Models\ShopItem;
use App\Models\Vehicle;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class ImportCataloguePhotos extends Command
{
    protected $signature = 'atharaman:import-photos {source : Absolute path to the Data folder}';

    protected $description = 'Import real catalogue photos from a structured Data folder into storage/app/public and attach them to DB records.';

    private const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'avif'];

    private int $copiedFiles = 0;
    private array $unmatched = [];

    public function handle(): int
    {
        $source = rtrim((string) $this->argument('source'), '/');

        if (!is_dir($source)) {
            $this->error("Source folder not found: {$source}");
            return self::FAILURE;
        }

        $targetRoot = storage_path('app/public/catalogue_images');
        if (is_dir($targetRoot)) {
            File::deleteDirectory($targetRoot);
        }
        File::makeDirectory($targetRoot, 0755, true);

        // Clear existing catalogue images for clean idempotent import
        Image::query()->whereIn('imageable_type', [
            Location::class,
            Accommodation::class,
            Restaurant::class,
            Guide::class,
            Shop::class,
            ShopItem::class,
            Vehicle::class,
        ])->delete();

        $stats = [
            'Locations' => $this->importFolderBased("{$source}/Location", Location::all(), 'name', 'locations'),
            'Accommodations' => $this->importFolderBased("{$source}/Accommodation", Accommodation::all(), 'accommodation_name', 'accommodations'),
            'Restaurants' => $this->importFolderBased("{$source}/Restaurant", Restaurant::all(), 'restaurant_name', 'restaurants'),
            'Guides' => $this->importGuides("{$source}/Guide"),
            'Shops & Items' => $this->importShopsAndItems("{$source}/Shop"),
            'Vehicles' => $this->importVehicles("{$source}/Vehicle"),
        ];

        $rows = [];
        foreach ($stats as $label => $info) {
            $rows[] = [$label, $info['matched'], $info['photos']];
        }

        $this->table(['Category', 'Entities Matched', 'Photos Imported'], $rows);
        $this->info("Total photos imported: {$this->copiedFiles}");

        if (!empty($this->unmatched)) {
            $this->warn('Unmatched items (' . count($this->unmatched) . '):');
            foreach (array_slice($this->unmatched, 0, 30) as $item) {
                $this->line(" - {$item}");
            }
        }

        return self::SUCCESS;
    }

    private function normalize(string $text): string
    {
        $text = strtolower(trim($text));
        $text = str_replace(["’", "'", "`"], '', $text);
        $text = preg_replace('/[^a-z0-9]+/', '', $text);
        return (string) $text;
    }

    private function listImageFiles(string $dir): array
    {
        if (!is_dir($dir)) {
            return [];
        }

        $files = [];
        foreach (scandir($dir) ?: [] as $entry) {
            if ($entry === '.' || $entry === '..' || str_starts_with($entry, '.')) {
                continue;
            }
            $full = "{$dir}/{$entry}";
            if (!is_file($full)) {
                continue;
            }
            $ext = strtolower(pathinfo($full, PATHINFO_EXTENSION));
            if (in_array($ext, self::ALLOWED_EXTENSIONS, true)) {
                $files[] = $full;
            }
        }

        natcasesort($files);
        return array_values($files);
    }

    private function attachFile(Model $model, string $sourceFile, string $folder, bool $isPrimary): void
    {
        $ext = strtolower(pathinfo($sourceFile, PATHINFO_EXTENSION)) ?: 'jpg';
        $base = Str::slug(pathinfo($sourceFile, PATHINFO_FILENAME)) ?: 'photo';
        $fileName = substr($base, 0, 60) . '-' . substr(md5($sourceFile), 0, 6) . '.' . $ext;
        $relative = "catalogue_images/{$folder}/{$model->getKey()}/{$fileName}";
        $dest = storage_path("app/public/{$relative}");

        File::ensureDirectoryExists(dirname($dest));
        File::copy($sourceFile, $dest);

        $model->images()->create([
            'image_url' => '/storage/' . $relative,
            'is_primary' => $isPrimary,
        ]);

        $this->copiedFiles++;
    }

    private function findEntity($collection, string $nameColumn, string $folderName): ?Model
    {
        $target = $this->normalize($folderName);
        if ($target === '') {
            return null;
        }

        foreach ($collection as $entity) {
            if ($this->normalize((string) $entity->{$nameColumn}) === $target) {
                return $entity;
            }
        }

        // Fallback: substring match
        foreach ($collection as $entity) {
            $cand = $this->normalize((string) $entity->{$nameColumn});
            if ($cand !== '' && (str_contains($cand, $target) || str_contains($target, $cand))) {
                return $entity;
            }
        }

        return null;
    }

    private function importFolderBased(string $root, $collection, string $nameColumn, string $storageFolder): array
    {
        $matched = 0;
        $photos = 0;

        if (!is_dir($root)) {
            return ['matched' => 0, 'photos' => 0];
        }

        foreach (File::directories($root) as $regionDir) {
            foreach (File::directories($regionDir) as $entityDir) {
                $folderName = basename($entityDir);
                $files = $this->listImageFiles($entityDir);
                if (empty($files)) {
                    continue;
                }

                $entity = $this->findEntity($collection, $nameColumn, $folderName);
                if (!$entity) {
                    $this->unmatched[] = "{$storageFolder}: {$folderName}";
                    continue;
                }

                $matched++;
                foreach ($files as $idx => $file) {
                    $this->attachFile($entity, $file, $storageFolder, $idx === 0);
                    $photos++;
                }
            }
        }

        return ['matched' => $matched, 'photos' => $photos];
    }

    private function importGuides(string $root): array
    {
        $matched = 0;
        $photos = 0;
        $guides = Guide::with('businessProfile.user')->get();

        if (!is_dir($root)) {
            return ['matched' => 0, 'photos' => 0];
        }

        foreach (File::directories($root) as $regionDir) {
            foreach ($this->listImageFiles($regionDir) as $file) {
                $target = $this->normalize(pathinfo($file, PATHINFO_FILENAME));

                $guide = $guides->first(function (Guide $g) use ($target) {
                    $display = $this->normalize((string) ($g->businessProfile?->display_name ?? ''));
                    $userName = $this->normalize((string) ($g->businessProfile?->user?->name ?? ''));
                    return $display === $target || $userName === $target
                        || ($display !== '' && str_contains($display, $target));
                });

                if (!$guide) {
                    $this->unmatched[] = 'guide: ' . basename($file);
                    continue;
                }

                $matched++;
                $this->attachFile($guide, $file, 'guides', true);
                $photos++;
            }
        }

        return ['matched' => $matched, 'photos' => $photos];
    }

    private function importShopsAndItems(string $root): array
    {
        $matchedShops = 0;
        $matchedItems = 0;
        $photos = 0;
        $shops = Shop::with('items')->get();

        if (!is_dir($root)) {
            return ['matched' => '0 shops / 0 items', 'photos' => 0];
        }

        foreach (File::directories($root) as $regionDir) {
            foreach (File::directories($regionDir) as $shopDir) {
                $shopName = basename($shopDir);
                $shop = $this->findEntity($shops, 'shop_name', $shopName);

                if (!$shop) {
                    $this->unmatched[] = "shop: {$shopName}";
                    continue;
                }

                $matchedShops++;
                $files = $this->listImageFiles($shopDir);
                $shopHasPrimary = false;

                foreach ($files as $file) {
                    $baseName = pathinfo($file, PATHINFO_FILENAME);
                    $norm = $this->normalize($baseName);

                    if (in_array($norm, ['logo', 'images', 'shop', 'cover'], true)) {
                        $isPrimary = ($norm === 'logo') || !$shopHasPrimary;
                        $this->attachFile($shop, $file, 'shops', $isPrimary);
                        if ($isPrimary) {
                            $shopHasPrimary = true;
                        }
                        $photos++;
                        continue;
                    }

                    $item = $this->findEntity($shop->items, 'item_name', $baseName);
                    if ($item) {
                        $this->attachFile($item, $file, 'shop_items', true);
                        $matchedItems++;
                        $photos++;
                    } else {
                        // Fallback: attach as extra shop photo if not matched to an item
                        $this->attachFile($shop, $file, 'shops', !$shopHasPrimary);
                        $shopHasPrimary = true;
                        $photos++;
                    }
                }
            }
        }

        return ['matched' => "{$matchedShops} shops / {$matchedItems} items", 'photos' => $photos];
    }

    private function importVehicles(string $root): array
    {
        $matchedIds = [];
        $photos = 0;
        $vehicles = Vehicle::with('businessProfile.user')->get();

        if (!is_dir($root)) {
            return ['matched' => 0, 'photos' => 0];
        }

        foreach (File::directories($root) as $regionDir) {
            $files = $this->listImageFiles($regionDir);

            // Group files by leading number prefix (e.g. "1 Toyota...", "1 Banda...")
            $byPrefix = [];
            foreach ($files as $file) {
                $base = pathinfo($file, PATHINFO_FILENAME);
                if (preg_match('/^(\d+)\.?\s+(.+)$/', $base, $m)) {
                    $byPrefix[$m[1]][] = ['file' => $file, 'label' => trim($m[2])];
                } else {
                    $byPrefix['other_' . md5($file)][] = ['file' => $file, 'label' => $base];
                }
            }

            foreach ($byPrefix as $group) {
                // First pass: find the vehicle photo matching vehicle_make_model
                $matchedVehicle = null;
                $vehiclePhotoFile = null;

                foreach ($group as $entry) {
                    $v = $this->findEntity($vehicles, 'vehicle_make_model', $entry['label']);
                    if ($v) {
                        $matchedVehicle = $v;
                        $vehiclePhotoFile = $entry['file'];
                        break;
                    }
                }

                // Fallback: match by driver/owner name if make/model didn't match
                if (!$matchedVehicle) {
                    foreach ($group as $entry) {
                        $norm = $this->normalize($entry['label']);
                        $matchedVehicle = $vehicles->first(function (Vehicle $v) use ($norm) {
                            $dn = $this->normalize((string) ($v->driver_name ?? ''));
                            $bp = $this->normalize((string) ($v->businessProfile?->display_name ?? ''));
                            $un = $this->normalize((string) ($v->businessProfile?->user?->name ?? ''));
                            return $dn === $norm || $un === $norm || ($bp !== '' && str_contains($bp, $norm));
                        });
                        if ($matchedVehicle) {
                            break;
                        }
                    }
                }

                if (!$matchedVehicle) {
                    foreach ($group as $entry) {
                        $this->unmatched[] = 'vehicle: ' . basename($entry['file']);
                    }
                    continue;
                }

                $matchedIds[$matchedVehicle->id] = true;

                // Attach actual vehicle photo as primary first, then any driver/secondary photo
                if ($vehiclePhotoFile) {
                    $this->attachFile($matchedVehicle, $vehiclePhotoFile, 'vehicles', true);
                    $photos++;
                }

                foreach ($group as $entry) {
                    if ($entry['file'] === $vehiclePhotoFile) {
                        continue;
                    }
                    $this->attachFile($matchedVehicle, $entry['file'], 'vehicles', $vehiclePhotoFile === null);
                    $photos++;
                }
            }
        }

        return ['matched' => count($matchedIds), 'photos' => $photos];
    }
}
