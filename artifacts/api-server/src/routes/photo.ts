import { Router, type IRouter } from "express";
import nodemailer from "nodemailer";
import { SendPhotoBody, SendPhotoResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/send-photo", async (req, res): Promise<void> => {
  const parsed = SendPhotoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json(SendPhotoResponse.parse({ success: false, message: "Буруу өгөгдөл" }));
    return;
  }

  const gmailUser = process.env.GMAIL_USER;
  const gmailPass = process.env.GMAIL_APP_PASSWORD;

  if (!gmailUser || !gmailPass) {
    req.log.error("GMAIL_USER or GMAIL_APP_PASSWORD not configured");
    res.status(500).json(SendPhotoResponse.parse({ success: false, message: "Имэйл тохиргоо хийгдээгүй байна" }));
    return;
  }

  const photoDataUrl = parsed.data.photo;
  const base64Data = photoDataUrl.replace(/^data:image\/\w+;base64,/, "");
  const imageBuffer = Buffer.from(base64Data, "base64");

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailUser,
      pass: gmailPass,
    },
  });

  try {
    await transporter.sendMail({
      from: gmailUser,
      to: "amgalanbaatar546@gmail.com",
      subject: "Вэбсайтаас авсан зураг",
      text: "Хэрэглэгч зураг авахыг зөвшөөрсний дараа авсан зураг хавсаргав.",
      attachments: [
        {
          filename: `photo-${Date.now()}.jpg`,
          content: imageBuffer,
          contentType: "image/jpeg",
        },
      ],
    });

    req.log.info("Photo sent successfully");
    res.json(SendPhotoResponse.parse({ success: true, message: "Зураг амжилттай илгээгдлээ" }));
  } catch (err) {
    req.log.error({ err }, "Failed to send photo email");
    res.status(500).json(SendPhotoResponse.parse({ success: false, message: "Имэйл илгээхэд алдаа гарлаа" }));
  }
});

export default router;
