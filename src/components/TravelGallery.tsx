import Image from "next/image";

const galleryImages = [
  {
    image:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900",
    title: "Mountain Adventures",
  },
  {
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900",
    title: "Tropical Destinations",
  },
  {
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900",
    title: "Beautiful Landscapes",
  },
];

export default function TravelGallery() {
  return (
    <section className="bg-white py-16 transition-colors duration-300 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Explore Beautiful Destinations
          </h2>

          <p className="mt-3 text-slate-500 dark:text-slate-400">
            Get inspired by places waiting to be discovered.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {galleryImages.map((item) => (
            <div
              key={item.title}
              className="group relative h-72 overflow-hidden rounded-2xl"
            >
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent" />

              <h3 className="absolute bottom-6 left-6 text-xl font-bold text-white">
                {item.title}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}