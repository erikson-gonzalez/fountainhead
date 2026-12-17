CREATE TABLE "admin_users" (
	"id" serial PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "admin_users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "artist_info" (
	"id" serial PRIMARY KEY NOT NULL,
	"tagline" text DEFAULT '' NOT NULL,
	"bio" text DEFAULT '' NOT NULL,
	"hero_tagline" text DEFAULT '' NOT NULL,
	"hero_video_url" text DEFAULT '' NOT NULL,
	"hero_video_url_mobile" text DEFAULT '' NOT NULL,
	"hero_poster_url" text DEFAULT '' NOT NULL,
	"hero_title_prefix" text DEFAULT 'Mastering the' NOT NULL,
	"hero_title_highlight" text DEFAULT 'Fretless' NOT NULL,
	"hero_title_suffix" text DEFAULT 'Dimension' NOT NULL,
	"testimonials_section_title" text DEFAULT 'Industry Voices' NOT NULL,
	"testimonials_section_subtitle" text DEFAULT 'What top artists and students say about working with Fountainhead.' NOT NULL,
	"about_heading" text DEFAULT 'TOM GELDSCHLÄGER' NOT NULL,
	"about_subheading" text DEFAULT 'Fountainhead' NOT NULL,
	"about_portrait_url" text DEFAULT '' NOT NULL,
	"endorsements" text DEFAULT '' NOT NULL,
	"endorsements_section_title" text DEFAULT 'Official Endorsements' NOT NULL,
	"music_links" text DEFAULT '' NOT NULL,
	"facebook_url" text DEFAULT '' NOT NULL,
	"instagram_url" text DEFAULT '' NOT NULL,
	"tiktok_url" text DEFAULT '' NOT NULL,
	"youtube_url" text DEFAULT '' NOT NULL,
	"bandcamp_url" text DEFAULT '' NOT NULL,
	"merch_url" text DEFAULT '' NOT NULL,
	"contact_email" text DEFAULT '' NOT NULL,
	"contact_phone" text DEFAULT '' NOT NULL,
	"contact_address" text DEFAULT '' NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "albums" (
	"id" serial PRIMARY KEY NOT NULL,
	"artist" text NOT NULL,
	"title" text NOT NULL,
	"release_date" text NOT NULL,
	"role" text NOT NULL,
	"role_type" text DEFAULT 'other' NOT NULL,
	"genre" text NOT NULL,
	"cover_url" text,
	"spotify_embed_url" text,
	"description" text,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "news" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"content" text NOT NULL,
	"excerpt" text,
	"image_url" text,
	"published_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "news_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"price_eur" numeric(10, 2) NOT NULL,
	"category" text NOT NULL,
	"image_url" text,
	"stock" integer,
	"digital" boolean DEFAULT false NOT NULL,
	"delivery_type" text,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"customer_email" text NOT NULL,
	"customer_name" text NOT NULL,
	"items" jsonb NOT NULL,
	"total_eur" numeric(10, 2) NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" serial PRIMARY KEY NOT NULL,
	"service_type" text NOT NULL,
	"date" text NOT NULL,
	"start_time" text NOT NULL,
	"end_time" text NOT NULL,
	"customer_name" text NOT NULL,
	"customer_email" text NOT NULL,
	"notes" text,
	"price_eur" numeric(10, 2) NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"duration_hours" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "book_offerings" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"price_eur" numeric(10, 2) NOT NULL,
	"unit" text NOT NULL,
	"tag" text,
	"icon" text,
	"image_url" text,
	"link_type" text DEFAULT 'booking' NOT NULL,
	"sort_order" numeric(4, 0) DEFAULT '0',
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quotes" (
	"id" serial PRIMARY KEY NOT NULL,
	"customer_name" text NOT NULL,
	"customer_email" text NOT NULL,
	"service_type" text NOT NULL,
	"song_count" integer DEFAULT 1 NOT NULL,
	"project_description" text NOT NULL,
	"genre" text,
	"budget" numeric(10, 2),
	"reference_links" text,
	"estimated_price" numeric(10, 2) NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quote_config" (
	"key" text PRIMARY KEY NOT NULL,
	"value" text NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "testimonials" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"role" text NOT NULL,
	"quote" text NOT NULL,
	"type" text DEFAULT 'artist' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "portal_access" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"student_of" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "portal_access_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "portal_lessons" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"duration" integer NOT NULL,
	"topic" text NOT NULL,
	"level" text DEFAULT 'intermediate' NOT NULL,
	"video_url" text NOT NULL,
	"thumbnail_url" text,
	"published_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "portal_resources" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"category" text NOT NULL,
	"file_url" text NOT NULL,
	"file_type" text NOT NULL,
	"size_kb" integer,
	"downloadable" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "portal_users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"password_hash" text,
	"name" text NOT NULL,
	"provider" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "portal_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "services" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"price_eur" numeric(10, 2) NOT NULL,
	"category" text NOT NULL,
	"tag" text,
	"icon" text,
	"duration_hours" numeric(4, 1),
	"unit" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "live_shows" (
	"id" serial PRIMARY KEY NOT NULL,
	"date" text NOT NULL,
	"venue" text NOT NULL,
	"city" text NOT NULL,
	"project" text NOT NULL,
	"ticket_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
