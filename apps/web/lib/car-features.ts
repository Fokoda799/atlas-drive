import type { ComponentType } from "react";
import { Snowflake, Camera, Gauge, Bluetooth, Power, Navigation, CircleParking, Usb, Smartphone, Baby, KeyRound, Wind } from "lucide-react";
import { CarFeature } from "@/lib/types";

// Single source of truth for feature -> icon, shared between the real
// CarCard and the admin preview dialog, so the preview can never quietly
// fall out of sync with what renters actually see.
export const FEATURE_ICONS: Record<CarFeature, ComponentType<{ className?: string }>> = {
  AIR_CONDITIONING: Snowflake,
  BACKUP_CAMERA: Camera,
  CRUISE_CONTROL: Gauge,
  BLUETOOTH: Bluetooth,
  START_STOP: Power,
  GPS: Navigation,
  PARKING_SENSORS: CircleParking,
  USB: Usb,
  APPLE_CARPLAY: Smartphone,
  ANDROID_AUTO: Smartphone,
  CHILD_SEAT: Baby,
  KEYLESS_ENTRY: KeyRound,
  AUTOMATIC_CLIMATE_CONTROL: Wind,
};
