import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import User from '@/models/User';
import OTP from '@/models/OTP';
import connectDB from '@/lib/mongodb';
import nodemailer from 'nodemailer';

// Configure nodemailer transporter
// Note: Requires process.env.SMTP_EMAIL and process.env.SMTP_PASSWORD
const transporter = nodemailer.createTransport({
    service: 'gmail', // You can change this if using a different provider
    auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASSWORD,
    },
});

export async function POST(req: NextRequest) {
    try {
        const { email } = await req.json();

        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 });
        }

        await connectDB();

        // 1. Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json({ error: 'User with this email already exists' }, { status: 409 });
        }

        // 2. Generate a 6-digit OTP
        const otp = crypto.randomInt(100000, 999999).toString();

        // 3. Save or update OTP in database
        await OTP.findOneAndUpdate(
            { email },
            { otp, createdAt: new Date() }, // Update createdAt to reset the 10-minute TTL
            { upsert: true, new: true }
        );

        // 4. Send email
        const mailOptions = {
            from: `"CompareME Arena" <${process.env.SMTP_EMAIL}>`,
            to: email,
            subject: 'Your CompareME Verification Code',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #0f1219; color: #ffffff; border-radius: 12px; border: 1px solid #1f2937;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #ec4899; margin: 0; font-size: 28px; text-transform: uppercase; font-weight: 900; letter-spacing: 1px;">CompareME</h1>
                        <p style="color: #94a3b8; font-size: 14px; margin-top: 5px;">The Ultimate Gamified Rating Arena</p>
                    </div>
                    
                    <div style="background-color: #1e293b; padding: 30px; border-radius: 8px; text-align: center;">
                        <h2 style="margin-top: 0; color: #f8fafc; font-size: 20px;">Verify your identity</h2>
                        <p style="color: #cbd5e1; margin-bottom: 25px; line-height: 1.5;">You're almost in the game. Use the code below to verify your email and complete your registration.</p>
                        
                        <div style="background-color: #0f1219; padding: 15px 20px; border-radius: 6px; display: inline-block; border: 1px solid #334155;">
                            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #8b5cf6;">${otp}</span>
                        </div>
                        
                        <p style="color: #64748b; font-size: 12px; margin-top: 30px;">This code will expire in 10 minutes. If you didn't request this, you can safely ignore this email.</p>
                    </div>
                </div>
            `
        };

        if (process.env.SMTP_EMAIL && process.env.SMTP_PASSWORD) {
            await transporter.sendMail(mailOptions);
        } else {
            // For development, just log the OTP if SMTP isn't configured
            console.log(`[DEV MODE] OTP for ${email}: ${otp}`);
        }

        return NextResponse.json({ message: 'OTP sent successfully' }, { status: 200 });

    } catch (error: any) {
        console.error('Send OTP Error:', error);
        return NextResponse.json({ error: 'Failed to send OTP. Please try again later.' }, { status: 500 });
    }
}
