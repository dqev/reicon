import { Link } from 'react-router-dom';
import { ToolItem } from './data';

export default function ToolCard({ tool }: { tool: ToolItem }) {
  return (
    <div className="group flex flex-col justify-between gap-5 p-5 sm:p-6 rounded-[22px] bg-[#1a1a1a] hover:bg-[#202020] card-inset min-h-[208px] transition-all duration-150 ease-out hover:-translate-y-[0.8px]">
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <Link
            to={tool.guideUrl}
            className="w-9 h-9 [&>svg]:w-full [&>svg]:h-full [&>img]:w-full [&>img]:h-full flex items-center justify-center shrink-0 transition-transform duration-150 ease-out group-hover:scale-[1.02]"
          >
            {tool.icon}
          </Link>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/[0.06] text-white/60 text-[11.5px] font-mono tabular-nums">
            {tool.version}
          </span>
        </div>

        <h3 className="text-[#ededed] font-medium text-[16.5px] tracking-[-0.015em] mb-1.5 leading-snug">
          <Link to={tool.guideUrl} className="hover:underline">
            {tool.name}
          </Link>
        </h3>

        <p className="text-white/55 text-[13.5px] leading-[1.55] m-0 line-clamp-2">
          {tool.description}
        </p>
      </div>

      <div className="flex items-center gap-3.5 pt-1">
        <Link
          to={tool.guideUrl}
          className="inline-flex items-center justify-center px-3.5 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-white text-[12.5px] font-medium transition-colors no-underline"
        >
          Guide
        </Link>
        <a
          href={tool.primaryAction.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[12.5px] font-medium text-white/50 hover:text-white transition-colors"
        >
          {tool.primaryAction.label}
        </a>
        <a
          href={tool.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[12.5px] font-medium text-white/50 hover:text-white transition-colors"
        >
          Source
        </a>
      </div>
    </div>
  );
}
