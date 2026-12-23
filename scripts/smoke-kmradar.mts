import { scrapeFromKMRadar } from "../src/lib/scraping";

async function main() {
  process.env.KMRADAR_MAX_RACES = process.env.KMRADAR_MAX_RACES || "40";
  const races = await scrapeFromKMRadar();
  console.log(`KMRadar: ${races.length} carreras (limit=${process.env.KMRADAR_MAX_RACES})`);
  console.log("sample:", JSON.stringify(races.slice(0, 2), null, 2));
  console.log({
    missingDate: races.filter((r) => !r.date).length,
    missingProv: races.filter((r) => !r.province || r.province === "Otra").length,
  });
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
