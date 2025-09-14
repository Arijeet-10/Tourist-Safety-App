"use client";

import { useState, useEffect, useCallback } from "react";
import { format } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Shield,
  Info,
  TrendingUp,
  TrendingDown,
  Minus,
  MapPinOff,
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- TYPESCRIPT INTERFACES ---
interface SafetyFactor {
  factor: string;
  impact: "High" | "Medium" | "Low";
  trend: "increasing" | "decreasing" | "stable";
}

interface SafetyData {
  safetyScore: number;
  safetyAssessment: string;
  factors: SafetyFactor[];
  lastUpdated: Date;
}

// --- DYNAMIC MOCK API ---
// Simulates a real AI backend by generating variable data.
const generateSafetyScore = async (
  location: GeolocationCoordinates | null
): Promise<SafetyData> => {
  await new Promise((resolve) => setTimeout(resolve, 1200)); // Simulate delay

  // Simulate potential API failure
  if (Math.random() < 0.1) {
    throw new Error("AI service unavailable.");
  }

  const safetyScore = Math.floor(Math.random() * 75) + 20; // Random score 20-95
  let safetyAssessment = "";
  const factors: SafetyFactor[] = [
    { factor: "Crime Reports", impact: "High", trend: "stable" },
    { factor: "Time of Day", impact: "Medium", trend: "stable" },
    { factor: "Police Presence", impact: "Medium", trend: "decreasing" },
    { factor: "Public Transport", impact: "Low", trend: "stable" },
  ];

  if (safetyScore > 75) {
    safetyAssessment =
      "Area is currently safe. Low number of incidents reported. Standard precautions are advised.";
    factors[0].trend = "decreasing";
    factors[0].impact = "Low";
  } else if (safetyScore > 50) {
    safetyAssessment =
      "Moderate safety concerns. Reports of petty theft in crowded areas. Be aware of your surroundings and valuables.";
    factors[0].trend = "stable";
    factors[0].impact = "Medium";
  } else {
    safetyAssessment =
      "High risk. It's advised to avoid this area if possible, especially after dark. Multiple recent incidents reported.";
    factors[0].trend = "increasing";
    factors[0].impact = "High";
  }

  return {
    safetyScore,
    safetyAssessment,
    factors,
    lastUpdated: new Date(),
  };
};

// --- HELPER FUNCTIONS & COMPONENTS ---
const getScoreStyling = (score: number) => {
  if (score > 75)
    return {
      color: "text-emerald-500",
      border: "border-emerald-500",
      bg: "bg-emerald-50",
    };
  if (score > 50)
    return {
      color: "text-amber-500",
      border: "border-amber-500",
      bg: "bg-amber-50",
    };
  return { color: "text-red-500", border: "border-red-500", bg: "bg-red-50" };
};

const getScoreIcon = (score: number) => {
  if (score > 75) return <CheckCircle className="h-5 w-5" />;
  if (score > 50) return <AlertTriangle className="h-5 w-5" />;
  return <Shield className="h-5 w-5" />;
};

// Custom hook for animating the count-up of the score
const useCountUp = (end: number, duration = 1500) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let startTime: number;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const current = Math.min(Math.floor((progress / duration) * end), end);
      setCount(current);
      if (progress < duration) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [end, duration]);
  return count;
};

const ScoreDisplay = ({ score }: { score: number }) => {
  const animatedScore = useCountUp(score);
  const { color } = getScoreStyling(score);
  const circumference = 2 * Math.PI * 60; // r="60"
  const strokeDashoffset = circumference * (1 - score / 100);

  return (
    <div className="relative flex h-40 w-40 items-center justify-center">
      <svg className="h-full w-full -rotate-90 transform">
        <circle
          r="60"
          cx="50%"
          cy="50%"
          strokeWidth="8"
          fill="transparent"
          className="stroke-border/20"
        />
        <circle
          r="60"
          cx="50%"
          cy="50%"
          strokeWidth="8"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className={cn("transition-all duration-1000 ease-out", color)}
          style={{ stroke: "currentColor" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-4xl font-bold">{animatedScore}</span>
        <span className="text-xs text-muted-foreground">out of 100</span>
      </div>
    </div>
  );
};

// --- MAIN COMPONENT ---
export default function SafetyScore() {
  const [scoreData, setScoreData] = useState<SafetyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [location, setLocation] = useState<GeolocationCoordinates | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  const loadSafetyScore = useCallback(
    async (loc: GeolocationCoordinates | null) => {
      setLoading(true);
      setApiError(null);
      try {
        const data = await generateSafetyScore(loc);
        setScoreData(data);
      } catch (error) {
        setApiError(
          error instanceof Error ? error.message : "An unknown error occurred."
        );
        setScoreData(null);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getLocation = useCallback(() => {
    setLocationError(null);
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation(position.coords);
        loadSafetyScore(position.coords);
      },
      (error) => {
        setLocationError(error.message);
        setLoading(false);
      }
    );
  }, [loadSafetyScore]);

  useEffect(() => {
    getLocation();
  }, [getLocation]);

  if (loading) {
    return <LoadingState />;
  }

  if (locationError) {
    return <LocationErrorState message={locationError} onRetry={getLocation} />;
  }

  if (apiError || !scoreData) {
    return (
      <ApiErrorState
        message={apiError}
        onRetry={() => loadSafetyScore(location)}
      />
    );
  }

  return (
    <SafetyScoreCard
      scoreData={scoreData}
      onRefresh={() => loadSafetyScore(location)}
    />
  );
}

// --- UI STATE COMPONENTS ---
const LoadingState = () => (
  <Card>
    <CardHeader>
      <CardTitle>Safety Score</CardTitle>
      <CardDescription>Analyzing local safety data...</CardDescription>
    </CardHeader>
    <CardContent className="flex flex-col items-center justify-center py-10">
      <div className="relative h-32 w-32">
        <div className="h-full w-full rounded-full border-4 border-gray-200 animate-pulse"></div>
        <RefreshCw className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 animate-spin text-primary" />
      </div>
      <p className="mt-4 text-muted-foreground">Fetching live data...</p>
    </CardContent>
  </Card>
);

const LocationErrorState = ({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) => (
  <Card>
    <CardContent className="p-6">
      <Alert variant="destructive">
        <MapPinOff className="h-4 w-4" />
        <AlertTitle>Location Access Denied</AlertTitle>
        <AlertDescription>
          {message}. Please enable location services to get a safety score.
        </AlertDescription>
      </Alert>
      <Button onClick={onRetry} className="w-full mt-4">
        <RefreshCw className="h-4 w-4 mr-2" /> Allow Location
      </Button>
    </CardContent>
  </Card>
);

const ApiErrorState = ({
  message,
  onRetry,
}: {
  message: string | null;
  onRetry: () => void;
}) => (
  <Card>
    <CardContent className="p-6">
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Unable to Load Score</AlertTitle>
        <AlertDescription>
          {message || "Please check your connection and try again."}
        </AlertDescription>
      </Alert>
      <Button onClick={onRetry} className="w-full mt-4">
        <RefreshCw className="h-4 w-4 mr-2" /> Retry
      </Button>
    </CardContent>
  </Card>
);

const SafetyScoreCard = ({
  scoreData,
  onRefresh,
}: {
  scoreData: SafetyData;
  onRefresh: () => void;
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const { safetyScore, safetyAssessment, factors, lastUpdated } = scoreData;
  const { color, border, bg } = getScoreStyling(safetyScore);
  const scoreLabel =
    safetyScore > 75 ? "Safe" : safetyScore > 50 ? "Moderate" : "High Risk";

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              Safety Score{" "}
              <Badge variant="outline" className={cn("text-xs", color)}>
                Live
              </Badge>
            </CardTitle>
            <CardDescription className="mt-1">
              Based on your current location
            </CardDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={onRefresh}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex flex-col items-center">
          <ScoreDisplay score={safetyScore} />
          <div className={cn("flex items-center gap-2 mt-4", color)}>
            {getScoreIcon(safetyScore)}
            <span className="text-lg font-semibold">{scoreLabel}</span>
          </div>
        </div>

        <Alert className={cn("border-l-4", border, bg)}>
          <Info className="h-4 w-4" />
          <AlertTitle>Safety Assessment</AlertTitle>
          <AlertDescription>{safetyAssessment}</AlertDescription>
        </Alert>

        <div>
          <div className="flex items-center justify-between">
            <span className="font-semibold">Safety Factors</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDetails(!showDetails)}
            >
              {showDetails ? "Hide Details" : "Show Details"}
            </Button>
          </div>
          {showDetails && (
            <div className="mt-2 space-y-2 animate-in fade-in duration-300">
              {factors.map((factor, i) => (
                <FactorItem key={i} factor={factor} />
              ))}
            </div>
          )}
        </div>

        <div className="pt-4 border-t text-xs text-muted-foreground flex justify-between">
          <span>Last updated</span>
          <span>{format(lastUpdated, "p")}</span>
        </div>
      </CardContent>
    </Card>
  );
};

const FactorItem = ({ factor }: { factor: SafetyFactor }) => {
  const TrendIcon = {
    increasing: <TrendingUp className="h-4 w-4 text-red-500" />,
    decreasing: <TrendingDown className="h-4 w-4 text-emerald-500" />,
    stable: <Minus className="h-4 w-4 text-gray-500" />,
  }[factor.trend];

  return (
    <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
      <div className="flex items-center gap-3">
        {TrendIcon}
        <p className="font-medium">{factor.factor}</p>
      </div>
      <Badge
        variant={
          factor.impact === "High"
            ? "destructive"
            : factor.impact === "Medium"
            ? "default"
            : "secondary"
        }
      >
        {factor.impact} Impact
      </Badge>
    </div>
  );
};
