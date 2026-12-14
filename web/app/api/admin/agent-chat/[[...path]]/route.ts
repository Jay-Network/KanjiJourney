import { forwardAgentChat } from "@/lib/agent-chat-server";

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
