import { ensureCreatorProfile } from "@/app/actions/ensureCreatorProfile";
import { CreatorOnboardingClient } from "./CreatorOnboardingClient";

export default async function CreatorOnboardingPage() {
  await ensureCreatorProfile();

  return <CreatorOnboardingClient />;
}
