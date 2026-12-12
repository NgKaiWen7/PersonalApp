import { listReadings } from "../../services/reading.service";

export default defineEventHandler(async () => {
  return listReadings();
});
