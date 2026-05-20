"use client";

// Must be "use client" — same reason as home page (server-side fetch fails locally)

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Clock, User, ArrowRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { BlogPost } from "@/types";

const BLOG_CATEGORIES = ["All", "Office", "Home", "Gaming", "Tips & Care"];

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    async function fetchPosts() {
      const db = supabase();
      let query = db
        .from("blog_posts")
        .select("*")
        .eq("published", true)
        .order("created_at", { ascending: false });

      if (activeCategory !== "All") {
        query = query.eq("category", activeCategory);
      }

      const { data } = await query;
      if (data) setPosts(data as BlogPost[]);
      setLoading(false);
    }
    fetchPosts();
  }, [activeCategory]);

  const featured = posts[0];
  const rest = posts.slice(1);

  return (
    <div className="min-h-screen bg-brand-white">
      {/* Page header */}
      <div className="bg-brand-light border-b border-brand-beige">
        <div className="container-site py-14 text-center">
          <span className="section-tag mx-auto justify-center">Furniture Insights</span>
          <h1 className="font-display text-5xl font-bold text-brand-dark mt-2">
            The Lumat Blog
          </h1>
          <p className="text-brand-muted mt-3 max-w-xl mx-auto">
            Expert tips on choosing, caring for, and styling furniture for Kenyan homes and offices.
          </p>
        </div>
      </div>

      <div className="container-site section-padding">
        {/* Category tabs */}
        <div className="flex gap-2 mb-10 overflow-x-auto pb-2">
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activeCategory === cat
                  ? "bg-brand-wood text-white"
                  : "bg-brand-light text-brand-muted hover:text-brand-dark"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={`blog-skeleton-${i}`} className="card animate-pulse">
                <div className="aspect-video bg-brand-beige" />
                <div className="p-5 space-y-2">
                  <div className="h-3 bg-brand-beige rounded w-1/3" />
                  <div className="h-5 bg-brand-beige rounded w-full" />
                  <div className="h-4 bg-brand-beige rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-brand-muted text-lg">No articles yet. Check back soon!</p>
          </div>
        ) : (
          <>
            {/* Featured post hero */}
            {featured && (
              <Link href={`/blog/${featured.slug}`} className="group block mb-12">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 card-hover overflow-hidden rounded-2xl">
                  <div className="relative aspect-video lg:aspect-auto lg:min-h-[360px]">
                    <Image
                      src={featured.cover_image}
                      alt={featured.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-8 bg-brand-light flex flex-col justify-center">
                    <span className="badge-featured mb-4 self-start">{featured.category}</span>
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-brand-dark mb-4 group-hover:text-brand-wood transition-colors">
                      {featured.title}
                    </h2>
                    <p className="text-brand-muted text-sm leading-relaxed mb-6">
                      {featured.excerpt}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-brand-muted">
                      <span className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5" />
                        {featured.author_name}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {featured.read_time} min read
                      </span>
                    </div>
                    <span className="mt-6 flex items-center gap-2 text-brand-wood text-sm font-medium">
                      Read Article <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Article grid */}
            {rest.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rest.map((post) => (
                  <Link key={post.id} href={`/blog/${post.slug}`} className="group block card-hover">
                    <div className="relative aspect-video overflow-hidden">
                      <Image
                        src={post.cover_image}
                        alt={post.title}
                        fill
                        sizes="33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5">
                      <span className="text-xs text-brand-wood font-medium uppercase tracking-wider">
                        {post.category}
                      </span>
                      <h3 className="font-display text-lg font-semibold text-brand-dark mt-2 mb-3 group-hover:text-brand-wood transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-sm text-brand-muted line-clamp-2 mb-4">{post.excerpt}</p>
                      <div className="flex items-center gap-3 text-xs text-brand-muted">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {post.author_name}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {post.read_time} min
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
