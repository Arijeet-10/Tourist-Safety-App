"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Loader,
  MapPin,
  ShieldAlert,
  Navigation,
  Maximize2,
  Minimize2,
  RefreshCw,
  Crosshair,
  Wifi,
  WifiOff,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Coords = {
  latitude: number;
  longitude: number;
};

// Mock data for geo-fenced zones
const geoFences = [
  {
    id: "zone-1",
    name: "High-Theft Area",
    center: { lat: 28.6562, lng: 77.241 }, // Red Fort area
    radius: 1000,
    severity: "high" as const,
  },
  {
    id: "zone-2",
    name: "Scam Prone Zone",
    center: { lat: 28.626, lng: 77.2166 }, // Connaught Place
    radius: 800,
    severity: "medium" as const,
  },
];

function isInsideZone(
  position: { lat: number; lng: number },
  zone: (typeof geoFences)[0]
) {
  const ky = 40000 / 360;
  const kx = Math.cos((position.lat * Math.PI) / 180.0) * ky;
  const dx = Math.abs(position.lng - zone.center.lng) * kx;
  const dy = Math.abs(position.lat - zone.center.lat) * ky;
  return Math.sqrt(dx * dx + dy * dy) * 1000 <= zone.radius;
}

export function MapView() {
  const [userPosition, setUserPosition] = useState<Coords | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [locationAccuracy, setLocationAccuracy] = useState<number | null>(null);

  // Handle online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const getCurrentLocation = () => {
    setLoading(true);
    setLocationError(null);

    if (!isOnline) {
      setLocationError(
        "No internet connection. Please check your connection and try again."
      );
      setLoading(false);
      return;
    }

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserPosition({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setLocationAccuracy(position.coords.accuracy);
          setLastUpdated(new Date());
          setLoading(false);
        },
        (error) => {
          let errorMessage = "Location access failed.";
          let suggestion = "";

          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = "Location access denied";
              suggestion =
                "Please enable location permissions in your browser settings.";
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = "Location unavailable";
              suggestion =
                "Make sure GPS is enabled and you have a clear view of the sky.";
              break;
            case error.TIMEOUT:
              errorMessage = "Location request timed out";
              suggestion =
                "Please try again. Make sure you have a stable internet connection.";
              break;
          }

          setLocationError(`${errorMessage}. ${suggestion}`);
          setLoading(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 300000, // 5 minutes
        }
      );
    } else {
      setLocationError(
        "Geolocation is not supported by your device or browser."
      );
      setLoading(false);
    }
  };

  useEffect(() => {
    getCurrentLocation();
  }, []);
  const apiKey = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY;
  const activeZone =
    userPosition &&
    geoFences.find((zone) =>
      isInsideZone(
        { lat: userPosition.latitude, lng: userPosition.longitude },
        zone
      )
    );

  const getMapUrl = () => {
    if (apiKey && apiKey !== 'YOUR_GEOAPIFY_API_KEY' && userPosition) {
      // Using a placeholder map service - in real app, you'd use Google Maps, Mapbox, etc.
      return `https://maps.geoapify.com/v1/staticmap?style=osm-bright-smooth&width=600&height=400&center=lonlat:${userPosition.longitude},${userPosition.latitude}&zoom=15&marker=lonlat:${userPosition.longitude},${userPosition.latitude};type:awesome;color:%233F51B5;size:large;icon:user&apiKey=${apiKey}`;
    }
    return "https://picsum.photos/seed/map-placeholder/800/600";
  };

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case "high":
        return "border-red-400 bg-red-50 text-red-800";
      case "medium":
        return "border-orange-400 bg-orange-50 text-orange-800";
      default:
        return "border-yellow-400 bg-yellow-50 text-yellow-800";
    }
  };

  const renderLoadingState = () => (
    <div className="flex flex-col items-center justify-center min-h-[250px] sm:min-h-[320px] px-4 text-center">
      <div className="relative">
        <Loader className="h-10 w-10 animate-spin text-primary" />
        <div className="absolute inset-0 animate-ping rounded-full bg-primary/20"></div>
      </div>
      <p className="mt-4 text-sm font-medium">Getting your location...</p>
      <p className="text-xs text-muted-foreground mt-1">
        This may take a few seconds
      </p>
      {!isOnline && (
        <div className="flex items-center gap-2 mt-3 text-xs text-orange-600">
          <WifiOff className="h-4 w-4" />
          <span>Offline - Check your connection</span>
        </div>
      )}
    </div>
  );

  const renderErrorState = () => (
    <div className="space-y-4 px-2 sm:px-0">
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle className="text-sm font-semibold">
          Location Error
        </AlertTitle>
        <AlertDescription className="text-xs sm:text-sm mt-1">
          {locationError}
        </AlertDescription>
      </Alert>
      <div className="flex flex-col sm:flex-row gap-2">
        <Button
          onClick={getCurrentLocation}
          disabled={loading}
          className="flex-1 h-11"
          size="sm"
        >
          <RefreshCw
            className={cn("h-4 w-4 mr-2", loading && "animate-spin")}
          />
          Try Again
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            navigator.permissions
              ?.query({ name: "geolocation" })
              .then((result) => {
                if (result.state === "prompt") {
                  getCurrentLocation();
                } else {
                  window.open("chrome://settings/content/location", "_blank");
                }
              });
          }}
          className="h-11"
          size="sm"
        >
          <Navigation className="h-4 w-4 mr-2" />
          Settings
        </Button>
      </div>
    </div>
  );

  const renderMapContent = () => (
    <div className="space-y-3">
      {/* Active Zone Alert */}
      {activeZone && (
        <Alert
          className={cn("border-l-4", getSeverityStyles(activeZone.severity))}
        >
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle className="text-sm font-semibold flex items-center gap-2">
            <span className="animate-pulse">⚠️</span>
            Safety Alert - {activeZone.name}
          </AlertTitle>
          <AlertDescription className="text-xs sm:text-sm mt-1">
            You're currently in a {activeZone.severity}-risk area. Stay alert
            and be cautious of your surroundings.
          </AlertDescription>
        </Alert>
      )}

      {/* Connection Status */}
      {!isOnline && (
        <Alert className="border-orange-200 bg-orange-50">
          <WifiOff className="h-4 w-4 text-orange-600" />
          <AlertTitle className="text-sm text-orange-800">
            Offline Mode
          </AlertTitle>
          <AlertDescription className="text-xs text-orange-700">
            Map data may be outdated. Connect to internet for real-time updates.
          </AlertDescription>
        </Alert>
      )}

      {/* Map Container */}
      <div
        className={cn(
          "relative overflow-hidden bg-gray-100 border",
          isFullScreen
            ? "fixed inset-0 z-50 rounded-none"
            : "rounded-lg aspect-[4/3] sm:aspect-[16/10]"
        )}
      >
        {/* Map Image */}
        <img
          src={`https://maps.geoapify.com/v1/staticmap?style=osm-carto&center=lonlat:${userPosition.longitude},${userPosition.latitude}&zoom=15&marker=lonlat:${userPosition.longitude},${userPosition.latitude};type:material;size:large;color:%23ff0000&apiKey=${process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY}`}
          alt="Current location map"
          className="w-full h-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = "https://picsum.photos/800/600?text=Map+Unavailable";
          }}
        />

        {/* Map Overlay Controls */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="h-10 w-10 p-0 bg-white/95 hover:bg-white shadow-lg backdrop-blur-sm"
            onClick={() => setIsFullScreen(!isFullScreen)}
          >
            {isFullScreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            className="h-10 w-10 p-0 bg-white/95 hover:bg-white shadow-lg backdrop-blur-sm"
            onClick={getCurrentLocation}
            disabled={loading}
          >
            <Crosshair className={cn("h-4 w-4", loading && "animate-spin")} />
          </Button>
        </div>

        {/* Online Status Indicator */}
        <div className="absolute top-3 left-3">
          <Badge
            variant={isOnline ? "secondary" : "destructive"}
            className="text-xs px-2 py-1 bg-white/95 backdrop-blur-sm"
          >
            {isOnline ? (
              <>
                <Wifi className="h-3 w-3 mr-1" /> Online
              </>
            ) : (
              <>
                <WifiOff className="h-3 w-3 mr-1" /> Offline
              </>
            )}
          </Badge>
        </div>

        {/* User Position Marker */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative">
            {/* Accuracy Circle */}
            {locationAccuracy && (
              <div
                className="absolute inset-0 rounded-full bg-blue-400/20 border border-blue-400/40"
                style={{
                  width: Math.min(locationAccuracy / 10, 100),
                  height: Math.min(locationAccuracy / 10, 100),
                  transform: "translate(-50%, -50%)",
                }}
              />
            )}

            {/* Pulsing Effect */}
            <div className="absolute inset-0 animate-ping bg-blue-500 rounded-full opacity-30" />

            {/* Main Marker */}
            <MapPin
              className="relative h-8 w-8 sm:h-10 sm:w-10 text-white drop-shadow-lg z-10"
              fill="#3B82F6"
            />
          </div>

          {/* You Are Here Badge */}
          <Badge className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs px-3 py-1 whitespace-nowrap">
            📍 You are here
          </Badge>
        </div>

        {/* Geo-fence Zones */}
        {geoFences.map((zone, index) => (
          <div
            key={zone.id}
            className={cn(
              "absolute rounded-full border-2 border-dashed opacity-70 pointer-events-none",
              zone.severity === "high"
                ? "border-red-400 bg-red-100/30"
                : "border-orange-400 bg-orange-100/30",
              // Position zones relatively on the map
              index === 0
                ? "top-1/4 right-1/4 w-16 h-16 sm:w-24 sm:h-24"
                : "bottom-1/4 left-1/4 w-12 h-12 sm:w-20 sm:h-20"
            )}
          >
            <Badge
              variant="destructive"
              className={cn(
                "absolute -top-3 left-1/2 -translate-x-1/2 text-xs whitespace-nowrap shadow-lg",
                zone.severity === "high" ? "bg-red-600" : "bg-orange-600"
              )}
            >
              {zone.name}
            </Badge>
          </div>
        ))}

        {/* Location Info Panel */}
        {/* <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm rounded-lg p-3 shadow-lg max-w-[200px]">
          <div className="text-xs space-y-1">
            {userPosition && (
              <>
                <p className="font-mono text-gray-600">
                  📍 {userPosition.latitude.toFixed(4)},{" "}
                  {userPosition.longitude.toFixed(4)}
                </p>
                {locationAccuracy && (
                  <p className="text-gray-500">
                    Accuracy: ±{Math.round(locationAccuracy)}m
                  </p>
                )}
              </>
            )}
            {lastUpdated && (
              <p className="text-gray-500">
                Updated:{" "}
                {lastUpdated.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            )}
          </div>
        </div> */}
      </div>
    </div>
  );

  const renderContent = () => {
    if (loading) return renderLoadingState();
    if (locationError) return renderErrorState();
    return renderMapContent();
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg sm:text-xl">
            Live Location Map
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              Real-time
            </Badge>
            {userPosition && !loading && (
              <Button
                variant="ghost"
                size="sm"
                onClick={getCurrentLocation}
                className="h-8 w-8 p-0"
                disabled={loading}
              >
                <RefreshCw
                  className={cn("h-3 w-3", loading && "animate-spin")}
                />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-3 sm:p-6 pt-0">{renderContent()}</CardContent>
    </Card>
  );
}
