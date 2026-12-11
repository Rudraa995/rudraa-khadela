import Database from "better-sqlite3";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  let email = "";
  try {
    const body = await req.json();
    email = (body?.email || "").trim().toLowerCase();
  } catch {
    return NextResponse.json({ exists: false }, { status: 400 });
  }
  if (!email) {
    return NextResponse.json({ exists: false, verified: false }, { status: 400 });
  }
  try {
    const db = new Database(process.env.DATABASE_PATH || "./auth.db", { readonly: true, fileMustExist: true });
    const row = db.prepare("SELECT emailVerified FROM user WHERE lower(email) = ?").get(email) as
      | { emailVerified: number | boolean }
      | undefined;
    db.close();
    return NextResponse.json({
      exists: !!row,
      verified: row ? Boolean(row.emailVerified) : false,
    });
  } catch {
    return NextResponse.json({ exists: false, verified: false });
  }
}