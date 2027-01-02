import { Link } from 'react-router-dom';
import type { BlogPost } from '@/data/blog-posts';

interface BlogCardProps {
  post: BlogPost;
  featured?: boolean;
}

export default function BlogCard({ post, featured = false }: BlogCardProps) {
  return (
    <article
      className={`group flex flex-col justify-between bg-[#1a1a1a] hover:bg-[#202020] card-inset transition-all duration-150 ease-out hover:-translate-y-[0.8px] ${
        featured
          ? 'rounded-[24px] p-6 sm:p-8 gap-6'
          : 'rounded-[22px] p-5 sm:p-6 gap-5 h-full'
      }`}
    >
      <div>
        <div className="flex items-center gap-2 font-mono text-[11.5px] text-white/45 mb-3">
          <time dateTime={post.publishedAt}>{post.dateFormatted}</time>
          <span aria-hidden="true">·</span>
          <span>{post.readingTime}</span>
        </div>

        <h2
          className={`font-display font-medium text-[#fefefe] tracking-[-0.02em] leading-[1.2] mb-2.5 ${
            featured ? 'text-[24px] sm:text-[32px] max-w-[780px]' : 'text-[19px] sm:text-[21px]'
          }`}
        >
          <Link
            to={`/blog/${post.slug}`}
            className="hover:underline underline-offset-4 decoration-white/25"
          >
            {post.title}
          </Link>
        </h2>

        <p
          className={`text-white/55 leading-[1.6] m-0 ${
            featured ? 'text-[15px] sm:text-[16px] max-w-[680px]' : 'text-[14px]'
          }`}
        >
          {post.headline}
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-2.5">
          <img
            src={post.author.avatar}
            alt={post.author.name}
            width={26}
            height={26}
            className="h-6.5 w-6.5 rounded-full bg-[#262626] object-cover ring-1 ring-white/10"
          />
          <span className="text-[13px] text-white/55">{post.author.name}</span>
        </div>

        <Link
          to={`/blog/${post.slug}`}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#ededed] group-hover:text-white transition-colors shrink-0"
        >
          <span>Read post</span>
          <span
            aria-hidden="true"
            className="transition-transform duration-150 ease-out group-hover:translate-x-0.5"
          >
            &rarr;
          </span>
        </Link>
      </div>
    </article>
  );
}
