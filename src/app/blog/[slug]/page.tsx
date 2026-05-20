"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Clock, User, ArrowLeft, Share2, ShoppingBag } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { BlogPost } from "@/types";
import toast from "react-hot-toast";

export default function BlogPostPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [post, setPost] = useState<BlogPost | null>(null);
  const [related, setRelated] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPost() {
      const db = supabase();
      const { data } = await db
        .from("blog_posts")
        .select("*")
        .eq("slug", slug)
        .eq("published", true)
        .single();

      if (data) {
        setPost(data as BlogPost);
        const { data: rel } = await db
          .from("blog_posts")
          .select("*")
          .eq("published", true)
          .eq("category", data.category)
          .neq("slug", slug)
          .limit(3);
        if (rel) setRelated(rel as BlogPost[]);
      }
      setLoading(false);
    }
    fetchPost();
  }, [slug]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: post?.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  if (loading) {
    return (
      <div className="container-site py-12 max-w-3xl animate-pulse">
        <div className="aspect-video bg-brand-beige rounded-2xl mb-8" />
        <div className="space-y-4">
          <div className="h-10 bg-brand-beige rounded w-3/4" />
          <div className="h-4 bg-brand-beige rounded w-1/3" />
          <div className="h-4 bg-brand-beige rounded w-full" />
          <div className="h-4 bg-brand-beige rounded w-full" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container-site py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-brand-dark mb-4">Article Not Found</h1>
        <Link href="/blog" className="btn-primary">Back to Blog</Link>
      </div>
    );
  }

  return (
    <div className="bg-brand-white min-h-screen">
      {/* Cover image */}
      <div className="relative h-64 md:h-96 w-full">
        <Image
          src={post.cover_image}
          alt={post.title}
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/80 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 container-site pb-10">
          <span className="badge-featured mb-3 inline-block">{post.category}</span>
          <h1 className="font-display text-3xl md:text-5xl font-bold text-white leading-tight max-w-3xl">
            {post.title}
          </h1>
        </div>
      </div>

      <div className="container-site py-10">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Article */}
          <article className="flex-1 max-w-3xl">
            {/* Meta */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-brand-muted mb-8 pb-6 border-b border-brand-beige">
              <Link href="/blog" className="flex items-center gap-1.5 hover:text-brand-wood transition-colors">
                <ArrowLeft className="w-4 h-4" />
                Back to Blog
              </Link>
              <span className="flex items-center gap-1.5">
                <User className="w-4 h-4" />
                {post.author_name}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {post.read_time} min read
              </span>
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 hover:text-brand-wood transition-colors ml-auto"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
            </div>

            {/* Content — rendered as HTML */}
            <div
              className="prose-article"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            {/* Shop CTA banner */}
            <div className="mt-12 bg-brand-wood rounded-2xl p-8 text-center">
              <ShoppingBag className="w-10 h-10 text-white/80 mx-auto mb-3" />
              <h3 className="font-display text-2xl font-bold text-white mb-2">
                Ready to Upgrade Your Space?
              </h3>
              <p className="text-white/80 mb-5">
                Browse our full collection of premium furniture with Kenya-wide delivery.
              </p>
              <Link href="/shop" className="btn-dark inline-flex">
                Shop Now
              </Link>
            </div>
          </article>

          {/* Sidebar — related posts */}
          {related.length > 0 && (
            <aside className="lg:w-72 shrink-0">
              <h3 className="font-display text-xl font-semibold text-brand-dark mb-5">
                Related Articles
              </h3>
              <div className="space-y-5">
                {related.map((r) => (
                  <Link key={r.id} href={`/blog/${r.slug}`} className="group block card-hover">
                    <div className="relative aspect-video overflow-hidden">
                      <Image src={r.cover_image} alt={r.title} fill sizes="288px" className="object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <div className="p-4">
                      <h4 className="font-semibold text-brand-dark text-sm group-hover:text-brand-wood transition-colors line-clamp-2">
                        {r.title}
                      </h4>
                      <p className="text-xs text-brand-muted mt-1">{r.read_time} min read</p>
                    </div>
                  </Link>
                ))}
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
