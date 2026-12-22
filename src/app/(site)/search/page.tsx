import type { Metadata } from "next";
import DonorSearch from "@/components/site/donor-search";
import PageIntro from "@/components/site/page-intro";

export const metadata: Metadata = {
  title: "Search Donors",
  description: "Find active blood donors by blood group, district and upazila.",
};

export default function SearchPage() {
  return (
    <>
      <PageIntro
        eyebrow="Find a donor"
        title="Search donors near the patient"
        description="Pick a blood group and a location. You can download the list as a PDF to share with family or the hospital."
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <DonorSearch />
      </div>
    </>
  );
}
