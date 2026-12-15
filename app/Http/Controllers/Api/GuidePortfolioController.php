<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Guide;
use App\Models\GuideBookingRequest;
use App\Models\GuideGalleryPhoto;
use App\Models\GuideTrip;
use App\Models\GuideUnavailableDate;
use App\Services\ProviderListingService;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GuidePortfolioController extends Controller
{
    public function __construct(
        protected ProviderListingService $listingService
    ) {
    }

    private function myGuideModel(Request $request): Guide
    {
        $profile = $this->listingService->profileForUser($request->user(), 'guide');

        return Guide::query()
            ->where('business_profile_id', $profile->id)
            ->firstOrFail();
    }

    /*
    |--------------------------------------------------------------------------
    | GUIDE TRIP HISTORY (PORTFOLIO)
    |--------------------------------------------------------------------------
    */

    public function myTrips(Request $request): JsonResponse
    {
        $guide = $this->myGuideModel($request);

        return response()->json(
            $guide->trips()->with(['location:id,name,district', 'images'])->get()
        );
    }

    public function storeTrip(Request $request): JsonResponse
    {
        $guide = $this->myGuideModel($request);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'location_id' => ['nullable', 'integer', 'exists:locations,id'],
            'trip_date' => ['required', 'date'],
            'duration_days' => ['nullable', 'integer', 'min:1', 'max:30'],
            'group_size' => ['nullable', 'integer', 'min:1', 'max:100'],
            'highlights' => ['nullable', 'string', 'max:2000'],
            'image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:8192'],
        ]);

        $trip = $guide->trips()->create([
            'title' => $validated['title'],
            'location_id' => $validated['location_id'] ?? null,
            'trip_date' => $validated['trip_date'],
            'duration_days' => $validated['duration_days'] ?? 1,
            'group_size' => $validated['group_size'] ?? null,
            'highlights' => $validated['highlights'] ?? null,
        ]);

        if ($request->hasFile('image')) {
            $this->listingService->storeSingleImage($trip, $request->file('image'));
        }

        return response()->json([
            'message' => 'Past trip added to your portfolio.',
            'trip' => $trip->load(['location:id,name,district', 'images']),
        ], 201);
    }

    public function destroyTrip(Request $request, int $tripId): JsonResponse
    {
        $guide = $this->myGuideModel($request);
        $trip = $guide->trips()->findOrFail($tripId);
        $trip->delete();

        return response()->json(['message' => 'Trip removed from portfolio.']);
    }

    /*
    |--------------------------------------------------------------------------
    | GUIDE PHOTO GALLERY
    |--------------------------------------------------------------------------
    */

    public function myGallery(Request $request): JsonResponse
    {
        $guide = $this->myGuideModel($request);

        return response()->json($guide->galleryPhotos()->get());
    }

    public function storeGalleryPhoto(Request $request): JsonResponse
    {
        $guide = $this->myGuideModel($request);

        $validated = $request->validate([
            'image' => ['required', 'image', 'mimes:jpeg,png,jpg,webp', 'max:8192'],
            'caption' => ['nullable', 'string', 'max:255'],
            'location_name' => ['nullable', 'string', 'max:150'],
        ]);

        $path = $request->file('image')->store('guide_gallery', 'public');

        $photo = $guide->galleryPhotos()->create([
            'image_url' => '/storage/' . ltrim($path, '/'),
            'caption' => $validated['caption'] ?? null,
            'location_name' => $validated['location_name'] ?? null,
        ]);

        return response()->json([
            'message' => 'Photo added to gallery.',
            'photo' => $photo,
        ], 201);
    }

    public function destroyGalleryPhoto(Request $request, int $photoId): JsonResponse
    {
        $guide = $this->myGuideModel($request);
        $photo = $guide->galleryPhotos()->findOrFail($photoId);
        $photo->delete();

        return response()->json(['message' => 'Photo removed from gallery.']);
    }

    /*
    |--------------------------------------------------------------------------
    | GUIDE AVAILABILITY CALENDAR
    |--------------------------------------------------------------------------
    */

    public function myCalendar(Request $request): JsonResponse
    {
        $guide = $this->myGuideModel($request);

        return response()->json([
            'availability_status' => $guide->availability_status,
            'booked_dates' => $guide->bookedDateStrings(),
            'blocked_dates' => $guide->blockedDateStrings(),
        ]);
    }

    public function toggleBlockedDate(Request $request): JsonResponse
    {
        $guide = $this->myGuideModel($request);

        $validated = $request->validate([
            'date' => ['required', 'date_format:Y-m-d'],
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        $date = $validated['date'];

        if (in_array($date, $guide->bookedDateStrings(), true)) {
            return response()->json([
                'message' => 'This date is already booked by an accepted tour request.',
            ], 422);
        }

        $existing = $guide->unavailableDates()->whereDate('blocked_date', $date)->first();

        if ($existing) {
            $existing->delete();
            $blocked = false;
        } else {
            $guide->unavailableDates()->create([
                'blocked_date' => $date,
                'reason' => $validated['reason'] ?? 'Unavailable',
            ]);
            $blocked = true;
        }

        return response()->json([
            'blocked' => $blocked,
            'date' => $date,
            'booked_dates' => $guide->bookedDateStrings(),
            'blocked_dates' => $guide->blockedDateStrings(),
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | GUIDE INCOMING BOOKING REQUESTS
    |--------------------------------------------------------------------------
    */

    public function incomingBookings(Request $request): JsonResponse
    {
        $guide = $this->myGuideModel($request);

        $bookings = $guide->bookingRequests()
            ->with([
                'user:id,name,email',
                'location:id,name,district',
            ])
            ->get();

        return response()->json($bookings);
    }

    public function respondBooking(Request $request, int $bookingId): JsonResponse
    {
        $guide = $this->myGuideModel($request);
        $booking = $guide->bookingRequests()->findOrFail($bookingId);

        $validated = $request->validate([
            'action' => ['required', 'in:accept,decline,complete'],
            'guide_response_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $action = $validated['action'];

        if ($action === 'accept') {
            // Check overlap with other already-accepted bookings
            $overlap = $guide->bookingRequests()
                ->where('id', '!=', $booking->id)
                ->where('status', 'accepted')
                ->whereDate('start_date', '<=', $booking->end_date)
                ->whereDate('end_date', '>=', $booking->start_date)
                ->exists();

            if ($overlap) {
                return response()->json([
                    'message' => 'These dates overlap with another accepted booking on your calendar.',
                ], 422);
            }

            $booking->status = 'accepted';
        } elseif ($action === 'decline') {
            $booking->status = 'declined';
        } else {
            $booking->status = 'completed';
        }

        $booking->guide_response_note = $validated['guide_response_note'] ?? $booking->guide_response_note;
        $booking->responded_at = now();
        $booking->save();

        return response()->json([
            'message' => match ($action) {
                'accept' => 'Booking request accepted! The dates are now marked as booked on your calendar.',
                'decline' => 'Booking request declined.',
                'complete' => 'Booking marked as completed.',
            },
            'booking' => $booking->fresh()->load(['user:id,name,email', 'location:id,name,district']),
            'booked_dates' => $guide->bookedDateStrings(),
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | TRAVELER BOOKING REQUESTS
    |--------------------------------------------------------------------------
    */

    public function storeBooking(Request $request, int $guideId): JsonResponse
    {
        $user = $request->user();

        if ($user->role === 'admin') {
            return response()->json([
                'message' => 'Only traveller accounts can submit guide booking requests.',
            ], 403);
        }

        $guide = Guide::with('businessProfile')->findOrFail($guideId);

        if ($guide->businessProfile && $guide->businessProfile->user_id === $user->id) {
            return response()->json([
                'message' => 'You cannot submit a booking request to your own guide profile.',
            ], 422);
        }

        if ($guide->availability_status === 'unavailable') {
            return response()->json([
                'message' => 'This guide is currently marked as unavailable for new bookings.',
            ], 422);
        }

        $validated = $request->validate([
            'location_id' => ['nullable', 'integer', 'exists:locations,id'],
            'start_date' => ['required', 'date', 'after_or_equal:today'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'group_size' => ['required', 'integer', 'min:1', 'max:' . max(1, (int) ($guide->max_group_size ?? 20))],
            'traveler_name' => ['required', 'string', 'max:255'],
            'traveler_phone' => ['required', 'string', 'max:40'],
            'traveler_whatsapp' => ['nullable', 'string', 'max:40'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        // Verify requested dates do not overlap accepted bookings or blocked dates
        $requestedDates = [];
        foreach (CarbonPeriod::create(Carbon::parse($validated['start_date']), Carbon::parse($validated['end_date'])) as $day) {
            $requestedDates[] = $day->format('Y-m-d');
        }

        $unavailable = array_merge($guide->bookedDateStrings(), $guide->blockedDateStrings());
        $conflicts = array_values(array_intersect($requestedDates, $unavailable));

        if (!empty($conflicts)) {
            return response()->json([
                'message' => 'Selected dates include unavailable/booked dates (' . implode(', ', array_slice($conflicts, 0, 3)) . '). Please choose available dates from the calendar.',
            ], 422);
        }

        $booking = GuideBookingRequest::create([
            'guide_id' => $guide->id,
            'user_id' => $user->id,
            'location_id' => $validated['location_id'] ?? null,
            'start_date' => $validated['start_date'],
            'end_date' => $validated['end_date'],
            'group_size' => $validated['group_size'],
            'traveler_name' => $validated['traveler_name'],
            'traveler_phone' => $validated['traveler_phone'],
            'traveler_whatsapp' => $validated['traveler_whatsapp'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'status' => 'pending',
        ]);

        return response()->json([
            'message' => 'Booking request sent! The guide will review your trip details and contact you directly once accepted.',
            'booking' => $booking->load(['guide.businessProfile:id,display_name', 'location:id,name']),
        ], 201);
    }

    public function myBookings(Request $request): JsonResponse
    {
        $bookings = GuideBookingRequest::query()
            ->where('user_id', $request->user()->id)
            ->with([
                'location:id,name,district',
                'guide' => fn ($q) => $q->with([
                    'businessProfile:id,display_name,business_email,contact_number,whatsapp_number',
                    'images' => fn ($iq) => $iq->orderByDesc('is_primary')->limit(1),
                ]),
            ])
            ->latest()
            ->get()
            ->map(function (GuideBookingRequest $booking) {
                $unlocked = in_array($booking->status, ['accepted', 'completed'], true);

                if ($booking->guide) {
                    $booking->setAttribute('unlocked_contact', $unlocked ? [
                        'phone' => $booking->guide->contact_number ?: $booking->guide->businessProfile?->contact_number,
                        'whatsapp' => $booking->guide->whatsapp_number ?: $booking->guide->businessProfile?->whatsapp_number,
                        'email' => $booking->guide->businessProfile?->business_email,
                    ] : null);

                    $booking->guide->makeHidden(['contact_number', 'whatsapp_number', 'coordinates']);
                    $booking->guide->businessProfile?->makeHidden(['contact_number', 'whatsapp_number', 'business_email']);
                }

                return $booking;
            });

        return response()->json($bookings);
    }

    public function cancelBooking(Request $request, int $bookingId): JsonResponse
    {
        $booking = GuideBookingRequest::query()
            ->where('user_id', $request->user()->id)
            ->findOrFail($bookingId);

        if ($booking->status !== 'pending') {
            return response()->json([
                'message' => 'Only pending booking requests can be cancelled.',
            ], 422);
        }

        $booking->status = 'cancelled';
        $booking->save();

        return response()->json([
            'message' => 'Booking request cancelled.',
            'booking' => $booking,
        ]);
    }
}
