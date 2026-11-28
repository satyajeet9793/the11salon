import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const resolvedParams = await params;
    const { id } = resolvedParams;
    const body = await req.json();
    const { name, role, phone, skills, salary, joiningDate, isAvailable } = body;

    const updateData: any = {};
    if (name !== undefined) updateData.name = name.trim();
    if (role !== undefined) updateData.role = role.trim();
    if (phone !== undefined) {
      updateData.phone = phone ? phone.toString().trim().replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '').replace(/^0(?=\d{10}$)/, '') : null;
    }
    if (skills !== undefined) updateData.skills = skills ? skills.trim() : null;
    if (salary !== undefined) {
      let parsedSalary: number | null = null;
      if (salary !== null && salary !== "") {
        const num = parseFloat(salary.toString().replace(/,/g, '').trim());
        if (!isNaN(num)) parsedSalary = num;
      }
      updateData.salary = parsedSalary;
    }
    if (joiningDate !== undefined) {
      let parsedJoiningDate: Date | null = null;
      if (joiningDate) {
        const d = new Date(joiningDate);
        if (!isNaN(d.getTime())) parsedJoiningDate = d;
      }
      updateData.joiningDate = parsedJoiningDate;
    }
    if (isAvailable !== undefined) updateData.isAvailable = Boolean(isAvailable);

    const updatedStaff = await prisma.staff.update({
      where: { id },
      data: updateData
    });

    return NextResponse.json(updatedStaff);
  } catch (error: any) {
    console.error("Error updating staff:", error);
    return NextResponse.json({ error: error?.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const resolvedParams = await params;
    const { id } = resolvedParams;

    await prisma.staff.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting staff:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
