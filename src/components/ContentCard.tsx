import Link from 'next/link';

type Item = {
  id: string;
  titleAr: string;
  title?: string;
  poster: string | null;
  displayPoster?: string;
  rating: number | null;
  year: number | null;
  quality?: string | null;
};

export default function ContentCard({ item, fluid = false }: { item: Item; fluid?: boolean }) {
  const poster = item.displayPoster || item.poster;
  const title = item.title || item.titleAr;
  return (
    <Link href={"/watch/" + item.id} className={"group " + (fluid ? "" : "shrink-0 w-[130px] md:w-[160px] snap-start")}>
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-zinc-800 border border-zinc-800 group-hover:border-[#e50914] group-active:scale-95 transition">
        {poster && (
          <img src={poster} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 to-transparent" />
        <div className="absolute top-2 inset-x-2 flex justify-between items-start">
          {item.rating ? (
            <div className="bg-black/80 px-1.5 py-0.5 rounded text-[10px] font-bold text-yellow-500">★ {item.rating.toFixed(1)}</div>
          ) : <div />}
          {item.year && <div className="bg-black/80 px-1.5 py-0.5 rounded text-[10px] font-bold text-white">{item.year}</div>}
        </div>
        {item.quality && <div className="absolute top-10 right-2 bg-[#e50914] px-1.5 py-0.5 rounded text-[10px] font-bold text-white">{item.quality}</div>}
      </div>
      <h3 className="text-sm font-semibold text-zinc-200 mt-2 truncate group-hover:text-[#e50914] transition">{title}</h3>
    </Link>
  );
}