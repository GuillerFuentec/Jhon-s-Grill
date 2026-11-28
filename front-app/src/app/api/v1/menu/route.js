import { MenuConfigurationError, requestMenu } from "@/app/lib/menu/menu_service";

export async function GET(request) {
  const headers = { "Cache-Control": "no-store" };

  try {
    const menu = await requestMenu(request.signal);
    return Response.json(menu, { headers });
  } catch (error) {
    if (request.signal.aborted) return new Response(null, { status: 499 });

    if (error instanceof MenuConfigurationError) {
      return Response.json({ detail: error.message }, { status: 503, headers });
    }

    console.error("Failed to load the Raccky menu:", error);
    return Response.json(
      { detail: "Could not load the menu." },
      { status: 502, headers },
    );
  }
}
