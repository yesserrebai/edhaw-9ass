'use client';

import { useEffect, useState } from 'react';

import { Location } from '@/types/types';

interface Props {
  onLocationSet: (loc: Location) => void;
}

export default function LocationPrompt({ onLocationSet }: Props) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loc, setLoc] = useState<Location | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setErrorMsg(null); // clear previous errors on success
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          const loc: Location = {
            city: data.address.state_district,
            region: data.address.state,
            postCode: data.address.postcode,
          };
          onLocationSet(loc);
          setLoc(loc); // store locally for UI display
        } catch (err: any) {
          console.error("Failed to reverse geocode:", err);
          setErrorMsg("Failed to determine your address.");
        }
      },
      (err) => {
        console.error("Geolocation error:", err);
        let message = "";
        switch (err.code) {
          case err.PERMISSION_DENIED:
            message =
              "Location permission denied. Please allow location access in your browser settings.";
            break;
          case err.POSITION_UNAVAILABLE:
            message = "Location information is unavailable.";
            break;
          case err.TIMEOUT:
            message = "Location request timed out. Please try again.";
            break;
          default:
            message = err.message || "Unable to retrieve your location.";
        }
        setErrorMsg(message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, [onLocationSet]);

  if (errorMsg) {
    return (
      <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md dark:bg-red-900 dark:border-red-700">
        <p className="text-sm text-red-700 dark:text-red-200">{errorMsg}</p>
      </div>
    );
  }

  if (loc) {
    return (
      <div className="mb-4 text-sm text-gray-600 dark:text-gray-300">
        Location detected: {loc.city}, {loc.region} {loc.postCode}
      </div>
    );
  }

  return (
    <div className="mb-4 text-sm text-gray-600 dark:text-gray-300">
      Requesting your location...
    </div>
  );
}
