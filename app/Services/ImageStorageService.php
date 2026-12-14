<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ImageStorageService
{
    public function usesSupabase(): bool
    {
        return filled(config('services.supabase.url'))
            && filled(config('services.supabase.service_key'))
            && filled(config('services.supabase.bucket'));
    }

    /**
     * Store an uploaded image file and return its public URL (either a full
     * Supabase public CDN URL in production or a local `/storage/...` path).
     */
    public function store(UploadedFile $file, string $folder): string
    {
        if ($this->usesSupabase()) {
            $url = (string) config('services.supabase.url');
            $key = (string) config('services.supabase.service_key');
            $bucket = (string) config('services.supabase.bucket');

            $extension = strtolower($file->getClientOriginalExtension() ?: $file->extension() ?: 'jpg');
            $objectPath = trim($folder, '/') . '/' . Str::uuid()->toString() . '.' . $extension;
            $mime = $file->getMimeType() ?: 'application/octet-stream';

            $response = Http::withHeaders([
                'Authorization' => "Bearer {$key}",
                'apikey' => $key,
                'x-upsert' => 'true',
            ])
                ->timeout(30)
                ->withBody(file_get_contents($file->getRealPath()), $mime)
                ->post("{$url}/storage/v1/object/{$bucket}/{$objectPath}");

            if ($response->successful()) {
                return "{$url}/storage/v1/object/public/{$bucket}/{$objectPath}";
            }

            Log::error('Supabase Storage upload failed; falling back to local public disk.', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);
        }

        $path = $file->store(trim($folder, '/'), 'public');

        return '/storage/' . ltrim($path, '/');
    }

    /**
     * Delete an image from Supabase Storage or local public disk.
     */
    public function delete(?string $imageUrl): void
    {
        $url = trim((string) $imageUrl);

        if ($url === '') {
            return;
        }

        if ($this->usesSupabase()) {
            $baseUrl = (string) config('services.supabase.url');
            $key = (string) config('services.supabase.service_key');
            $bucket = (string) config('services.supabase.bucket');
            $publicPrefix = "{$baseUrl}/storage/v1/object/public/{$bucket}/";

            if (str_starts_with($url, $publicPrefix)) {
                $objectPath = substr($url, strlen($publicPrefix));

                try {
                    Http::withHeaders([
                        'Authorization' => "Bearer {$key}",
                        'apikey' => $key,
                    ])
                        ->timeout(15)
                        ->delete("{$baseUrl}/storage/v1/object/{$bucket}/{$objectPath}");
                } catch (\Throwable $e) {
                    Log::warning('Failed to delete object from Supabase Storage.', [
                        'path' => $objectPath,
                        'error' => $e->getMessage(),
                    ]);
                }

                return;
            }
        }

        if (str_starts_with($url, 'http://') || str_starts_with($url, 'https://')) {
            return;
        }

        $path = ltrim(str_replace('/storage/', '', $url), '/');

        if ($path !== '' && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }
}
