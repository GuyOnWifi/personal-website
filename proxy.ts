import { NextResponse, type NextRequest } from "next/server";
import { VIEW_COOKIE } from "@/lib/view";

// Two looks for the site, picked by the `view` cookie (set by ViewSwitch):
// the notebook (the default) or the classic pages. Both live at the same URLs;
// in notebook mode / and /blog are served from app/notebook, and both of those
// render the same pad, so the tabs can turn its pages without a reload.
const NOTEBOOK: Record<string, string> = {
    "/": "/notebook",
    "/blog": "/notebook/blog",
};

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // the internal routes (and the old prototype) aren't addresses of their own
    if (pathname === "/lab/notebook" || pathname === "/notebook") return NextResponse.redirect(new URL("/", request.url), 308);
    if (pathname === "/notebook/blog") return NextResponse.redirect(new URL("/blog", request.url), 308);

    const target = NOTEBOOK[pathname];
    if (target && request.cookies.get(VIEW_COOKIE)?.value !== "classic") {
        return NextResponse.rewrite(new URL(target, request.url));
    }
    return NextResponse.next();
}

export const config = {
    matcher: ["/", "/blog", "/notebook", "/notebook/blog", "/lab/notebook"],
};
