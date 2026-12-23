CREATE TYPE "public"."service_cta_target" AS ENUM('contact', 'whatsapp');--> statement-breakpoint
CREATE TYPE "public"."service_key" AS ENUM('web', 'apps', 'brand', 'marketing');--> statement-breakpoint
ALTER TYPE "public"."media_owner_type" ADD VALUE 'service';--> statement-breakpoint
CREATE TABLE "services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" "service_key" NOT NULL,
	"position" integer NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"summary" text DEFAULT '' NOT NULL,
	"key_points" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"intro" text DEFAULT '' NOT NULL,
	"includes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"cta_label" text DEFAULT 'Conversemos' NOT NULL,
	"cta_target" "service_cta_target" DEFAULT 'contact' NOT NULL,
	"image_media_id" uuid,
	"seo_title" text DEFAULT '' NOT NULL,
	"seo_description" text DEFAULT '' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "services_key_unique" UNIQUE("key"),
	CONSTRAINT "services_position_unique" UNIQUE("position"),
	CONSTRAINT "services_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "services" ADD CONSTRAINT "services_image_media_id_media_assets_id_fk" FOREIGN KEY ("image_media_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
INSERT INTO "services" ("key", "position", "slug", "name", "summary", "key_points", "intro", "includes", "cta_label", "seo_title", "seo_description") VALUES
('web', 1, 'web-y-ecommerce', 'Web y e-commerce', 'Sitios y tiendas rápidas que explican lo que haces y venden.', '["Diseño a medida, no plantillas","Tienda con carrito y pagos","Lista para Google desde el primer día"]'::jsonb, 'Una web rápida que explica lo que haces y convierte visitas en clientes.', '[{"title":"Diseño a medida","description":"Hecho para tu marca, no una plantilla."},{"title":"Tienda en línea","description":"Catálogo, carrito y pagos en línea."},{"title":"Rápida en celular","description":"Carga en segundos en cualquier red."},{"title":"Lista para Google","description":"SEO básico desde el primer día."},{"title":"Fácil de actualizar","description":"Cambias textos y productos tú mismo."},{"title":"A tu medida","description":"Reservas, delivery o integraciones que tu negocio necesite."}]'::jsonb, 'Cotiza tu web', 'Diseño web y e-commerce en Lima | navike21', 'Webs y tiendas en línea rápidas y fáciles de administrar para negocios de Lima y todo el Perú.'),
('apps', 2, 'software-y-apps', 'Software y apps', 'Software a medida y apps para iOS y Android que ordenan tu operación.', '["Sistemas web a medida","Apps para iOS y Android","Integración con lo que ya usas"]'::jsonb, '', '[]'::jsonb, 'Conversemos', '', ''),
('brand', 3, 'diseno-ux-ui-y-marca', 'Diseño UX/UI y marca', 'Una identidad clara y pantallas fáciles de usar.', '["Identidad de marca","Diseño de interfaces","Prototipos que se prueban"]'::jsonb, '', '[]'::jsonb, 'Conversemos', '', ''),
('marketing', 4, 'marketing-digital-y-seo', 'Marketing digital y SEO', 'SEO, anuncios, redes y email marketing para que te encuentren y te elijan.', '["Posicionamiento en Google","Anuncios en Google y redes","Email marketing"]'::jsonb, '', '[]'::jsonb, 'Conversemos', '', '');
