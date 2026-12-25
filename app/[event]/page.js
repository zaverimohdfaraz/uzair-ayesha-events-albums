import { connection } from "next/server";
import { notFound } from "next/navigation";
import EventView from "@/components/EventView";
import { EVENTS } from "@/lib/config";

const BAR = { dhamaal: "#141110", haldi: "#ffe27a", nikah: "#ffffff", walima: "#681426" };

export async function generateViewport({ params }) {
  return { themeColor: BAR[(await params).event] };
}

export default async function EventPage({ params }) {
  await connection(); // read settings at request time
  const { event } = await params;
  if (!Object.hasOwn(EVENTS, event)) notFound();
  return <EventView event={event} alwaysOpen={process.env.UPLOADS_ALWAYS_OPEN === "1"} />;
}
