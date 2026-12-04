CREATE TABLE "stores" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"category" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"province" text NOT NULL,
	"city" text NOT NULL,
	"area" text,
	"street_address" text,
	"show_address" boolean DEFAULT false NOT NULL,
	"phone" text,
	"email" text,
	"collection" boolean DEFAULT true NOT NULL,
	"local_delivery" boolean DEFAULT false NOT NULL,
	"nationwide_delivery" boolean DEFAULT false NOT NULL,
	"delivery_notes" text,
	"verified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "stores_owner_id_unique" UNIQUE("owner_id"),
	CONSTRAINT "stores_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "stores" ADD CONSTRAINT "stores_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "stores_status_created" ON "stores" USING btree ("status","created_at");