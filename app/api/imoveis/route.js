import { NextResponse } from "next/server";
import { queryProperties, createProperty } from "../../../src/lib/db.js";
import { parseImoveisOptions, resolveLocalNames } from "../../../src/lib/imoveis-options.js";
import { getSessionUser } from "../../../src/lib/session.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const options = parseImoveisOptions(searchParams);
    options.localNames = await resolveLocalNames(searchParams);

    const { total, imoveis } = await queryProperties(options);
    return NextResponse.json({
      total: total ?? imoveis.length,
      imoveis,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getSessionUser();
    const data = await request.json();

    const imovel = await createProperty(data, user ? user.id : data.owner_id);
    return NextResponse.json(imovel, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
