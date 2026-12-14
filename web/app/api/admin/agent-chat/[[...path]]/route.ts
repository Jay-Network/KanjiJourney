import { forwardAgentChat, notFound } from "@/lib/agent-chat-server";

// Owner-only proxy to the private agent chat service (see lib/agent-chat-server.ts).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ path?: string[] }> };

async function handle(req: Request, { params }: Context) {
  const { path = [] } = await params;
  return forwardAgentChat(req, path);
}

export const GET = handle;
export const POST = handle;
// Every other method answers like an unknown path: an empty 404, no Allow header.
const none = async () => notFound();
export const PUT = none;
export const PATCH = none;
export const DELETE = none;
export const OPTIONS = none;
