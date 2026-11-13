import { NextResponse } from "next/server";
import { getPropertyById, updateProperty, deleteProperty } from "../../../../src/lib/db.js";
import { getSessionUser } from "../../../../src/lib/session.js";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const imovel = await getPropertyById(id);
    if (!imovel) {
      return NextResponse.json({ error: "Imóvel não encontrado" }, { status: 404 });
    }
    return NextResponse.json(imovel);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    const data = await request.json();

    const updated = await updateProperty(id, data, user && !user.is_superuser ? user.id : null);
    if (!updated) {
      return NextResponse.json({ error: "Imóvel não encontrado ou sem autorização" }, { status: 403 });
    }
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    await deleteProperty(id, user && !user.is_superuser ? user.id : null);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
