from pathlib import Path
import re
from aiohttp import web
from server import PromptServer


@PromptServer.instance.routes.get("/large_3d_upload/frontend_module")
async def frontend_module(request):
    assets = Path(PromptServer.instance.web_root) / "assets"
    modules = list(assets.glob("Load3dUtils-*.js"))
    if len(modules) != 1:
        return web.json_response(
            {"error": f"Esperava um módulo Load3dUtils; encontrei {len(modules)}."},
            status=404,
        )
    try:
        content = modules[0].read_text(encoding="utf-8")
    except OSError as error:
        return web.json_response({"error": str(error)}, status=500)
    match = re.search(r"Load3dUtils as (\w+)", content[content.rfind("export{"):])
    if not match:
        return web.json_response({"error": "Exportação Load3dUtils não encontrada."}, status=404)
    return web.json_response({"url": f"/assets/{modules[0].name}", "export": match.group(1)})


NODE_CLASS_MAPPINGS = {}
NODE_DISPLAY_NAME_MAPPINGS = {}
WEB_DIRECTORY = "./web"
