import { Link } from 'react-router-dom';

const WEIGHT_CARDS = [
  {
    src: '/ui/outline.webp',
    alt: 'Reicon Outline weight icon preview in a Mail app interface',
    to: '/icons?weight=outline',
    label: 'Browse Outline icons',
  },
  {
    src: '/ui/filled.webp',
    alt: 'Reicon Filled weight icon preview in a Mail app interface',
    to: '/icons?weight=filled',
    label: 'Browse Filled icons',
  },
];

export default function Weights() {
  return (
    <section
      id="weights"
      className="reveal max-w-[1160px] mx-auto px-4 sm:px-6 md:px-10 py-10 md:py-14"
    >
      <h2 className="font-sans font-normal text-[22px] sm:text-[26px] text-[#fefefe] tracking-[-0.02em] text-center mb-8 sm:mb-10 md:mb-12">
        Two weights, every icon
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-[18px]">
        {WEIGHT_CARDS.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            aria-label={card.label}
            className="group block rounded-[24px] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B8AFB]"
          >
            <img
              src={card.src}
              alt={card.alt}
              width={1160}
              height={878}
              loading="lazy"
              decoding="async"
              className="block w-full h-auto transition-transform duration-300 ease-out group-hover:scale-[1.008] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
