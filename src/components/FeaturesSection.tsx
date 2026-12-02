import {
  Users,
  ShieldCheck,
  Globe2,
  HeartHandshake,
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Group Travel",
    description: "Travel with like-minded people and make new friends.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Events",
    description: "Discover trusted and organised travel experiences.",
  },
  {
    icon: Globe2,
    title: "Global Destinations",
    description: "Explore amazing destinations around the world.",
  },
  {
    icon: HeartHandshake,
    title: "Travel Community",
    description: "Share, plan and experience unforgettable journeys.",
  },
];

export default function FeaturesSection() {
  return (
    <section className="border-b border-slate-100 bg-white py-10">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 md:grid-cols-4">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <div
              key={feature.title}
              className="flex items-start gap-3"
            >
              <div className="rounded-lg bg-teal-50 p-3 text-teal-700">
                <Icon size={24} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-1 text-sm leading-relaxed text-slate-500">
                  {feature.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}