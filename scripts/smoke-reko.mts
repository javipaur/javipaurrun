import { scrapeFromReko } from "../src/lib/scraping";

async function main() {
  process.env.REKO_MAX_RACES = process.env.REKO_MAX_RACES || "40";
  const races = await scrapeFromReko();
  console.log(`REKO: ${races.length} carreras (limit=${process.env.REKO_MAX_RACES})`);
  console.log("sample:", JSON.stringify(races.slice(0, 2), null, 2));
  const missingDate = races.filter((r) => !r.date);
  const missingProv = races.filter((r) => !r.province || r.province === "Otra");
  const missingCoords = races.filter((r) => r.latitude == null || r.longitude == null);
  console.log({
    missingDate: missingDate.length,
    missingProv: missingProv.length,
    missingCoords: missingCoords.length,
  });
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
