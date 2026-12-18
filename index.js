/** Host entry for PCL Box: wires the shared Minecraft service to tools and HTTP routes. */

import { ROUTE_PREFIX } from './lib/constants.js';
import { createRouteHandler } from './lib/routes.js';
import { PclBoxService } from './lib/service.js';
import { createMinecraftTool } from './lib/tool.js';
import { createHostAi, createHostWeb } from './lib/ai.js';

export const name = 'dsh-pclbox';
export const inject = ['tools', 'webServer'];

/**
 * Registers the model tool and the browser API under the plugin's lifetime.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 */
export function apply(ctx) {
  const service = new PclBoxService({ ai: createHostAi(ctx), web: createHostWeb(ctx) });
  ctx.effect(() => () => service.dispose(), 'dsh-pclbox: abort downloads on dispose');
  ctx.effect(() => ctx.tools.register(createMinecraftTool(service)), 'dsh-pclbox: minecraft_manager tool');
  ctx.effect(
    () => ctx.webServer.register({
      kind: 'prefix',
      path: ROUTE_PREFIX,
      handler: createRouteHandler(service),
    }),
    'dsh-pclbox: /api/pclbox routes',
  );
}
