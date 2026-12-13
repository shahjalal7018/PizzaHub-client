
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const image = formData.get("image");

    if (!(image instanceof File)) {
      return NextResponse.json(
        { message: "ছবি পাওয়া যায়নি" },
        { status: 400 }
      );
    }

    if (!image.type.startsWith("image/")) {
      return NextResponse.json(
        { message: "শুধু ছবির ফাইল আপলোড করা যাবে" },
        { status: 400 }
      );
    }

    if (image.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { message: "ছবির সাইজ 5MB-এর কম হতে হবে" },
        { status: 400 }
      );
    }

    const apiKey = process.env.IMGBB_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { message: "ImgBB API Key পাওয়া যায়নি" },
        { status: 500 }
      );
    }

    const uploadData = new FormData();
    uploadData.append("image", image);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${apiKey}`,
      {
        method: "POST",
        body: uploadData,
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      return NextResponse.json(
        { message: "ছবি আপলোড করা যায়নি" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      imageUrl: result.data.url,
    });
  } catch {
    return NextResponse.json(
      { message: "সার্ভারে সমস্যা হয়েছে" },
      { status: 500 }
    );
  }
}
