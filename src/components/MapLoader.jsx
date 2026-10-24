"use client";
import dynamic from "next/dynamic";

const MapView = dynamic(() => import("./MapView"), { ssr: false });

export default function MapLoader(props) {
  return <MapView {...props} />;
}
