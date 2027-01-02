import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PackageItem } from './data';

function PackageVersionChip({ npmPkg, fallback }: { npmPkg?: string; fallback: string }) {
  const [version, setVersion] = useState<string>(fallback);

  useEffect(() => {
    if (!npmPkg || npmPkg.includes('_')) return;
    let isMounted = true;
    fetch(`https://registry.npmjs.org/${npmPkg}/latest`)
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Registry request failed');
      })
      .then((data) => {
        if (isMounted && data && data.version) {
          setVersion(`v${data.version}`);
        }
      })
      .catch(() => {
        // Fallback to exact monorepo version
      });

    return () => {
      isMounted = false;
    };
  }, [npmPkg]);

  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/[0.06] text-white/60 text-[11.5px] font-mono tabular-nums">
      {version}
    </span>
  );
}

export default function PackageCard({ pkg }: { pkg: PackageItem }) {
  return (
    <div className="group flex flex-col justify-between gap-5 p-5 sm:p-6 rounded-[22px] bg-[#1a1a1a] hover:bg-[#202020] card-inset min-h-[208px] transition-all duration-150 ease-out hover:-translate-y-[0.8px]">
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <Link
            to={pkg.guideUrl}
            className="w-9 h-9 [&>svg]:w-full [&>svg]:h-full [&>img]:w-full [&>img]:h-full flex items-center justify-center shrink-0 transition-transform duration-150 ease-out group-hover:scale-[1.02]"
          >
            {pkg.icon}
          </Link>
          <PackageVersionChip npmPkg={pkg.npmPkg} fallback={pkg.version} />
        </div>

        <h3 className="text-[#ededed] font-medium text-[16.5px] tracking-[-0.015em] mb-1.5 leading-snug">
          <Link to={pkg.guideUrl} className="hover:underline">
            {pkg.name}
          </Link>
        </h3>

        <p className="text-white/55 text-[13.5px] leading-[1.55] m-0 line-clamp-2">
          {pkg.description}
        </p>
      </div>

      <div className="flex items-center gap-3.5 pt-1">
        <Link
          to={pkg.guideUrl}
          className="inline-flex items-center justify-center px-3.5 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-white text-[12.5px] font-medium transition-colors no-underline"
        >
          Guide
        </Link>
        <a
          href={pkg.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[12.5px] font-medium text-white/50 hover:text-white transition-colors"
        >
          Source
        </a>
        {pkg.npmUrl && (
          <a
            href={pkg.npmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[12.5px] font-medium text-white/50 hover:text-white transition-colors"
          >
            {pkg.registryLabel ?? 'npm'}
          </a>
        )}
      </div>
    </div>
  );
}
