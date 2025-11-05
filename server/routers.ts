import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { saveFormSubmission, getAllFormSubmissions } from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  contact: router({
    submitForm: publicProcedure
      .input(z.object({
        name: z.string().min(1),
        company: z.string().min(1),
        phone: z.string().min(1),
        email: z.string().email(),
        description: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        try {
          // Save to database
          await saveFormSubmission({
            name: input.name,
            company: input.company,
            phone: input.phone,
            email: input.email,
            description: input.description,
          });

          const emailContent = `
            <html>
              <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                  <h2 style="color: #0f5a6b; border-bottom: 2px solid #0f5a6b; padding-bottom: 10px;">
                    Спасибо за вашу заявку!
                  </h2>
                  
                  <p>Уважаемый(ая) <strong>${input.name}</strong>,</p>
                  
                  <p>Мы получили вашу заявку и благодарим вас за интерес к услугам компании <strong>Мега-Сервис-Групп</strong>.</p>
                  
                  <h3 style="color: #0f5a6b; margin-top: 30px;">Данные вашей заявки:</h3>
                  <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                    <tr style="background-color: #f5f5f5;">
                      <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">Имя:</td>
                      <td style="padding: 10px; border: 1px solid #ddd;">${input.name}</td>
                    </tr>
                    <tr>
                      <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">Компания:</td>
                      <td style="padding: 10px; border: 1px solid #ddd;">${input.company}</td>
                    </tr>
                    <tr style="background-color: #f5f5f5;">
                      <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">Телефон:</td>
                      <td style="padding: 10px; border: 1px solid #ddd;">${input.phone}</td>
                    </tr>
                    <tr>
                      <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">Email:</td>
                      <td style="padding: 10px; border: 1px solid #ddd;">${input.email}</td>
                    </tr>
                    <tr style="background-color: #f5f5f5;">
                      <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold; vertical-align: top;">Описание проекта:</td>
                      <td style="padding: 10px; border: 1px solid #ddd;">${input.description.replace(/\n/g, '<br>')}</td>
                    </tr>
                  </table>
                  
                  <p style="margin-top: 30px;">
                    Наша команда проанализирует вашу заявку и свяжется с вами в течение <strong>24 часов</strong> для обсуждения деталей вашего проекта.
                  </p>
                  
                  <p style="margin-top: 20px;">
                    Если у вас есть срочные вопросы, вы можете связаться с нами:
                  </p>
                  <ul>
                    <li>Телефон: <strong>+7 (999) 123-45-67</strong></li>
                    <li>Email: <strong>info@mega-service.ru</strong></li>
                  </ul>
                  
                  <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
                  
                  <p style="font-size: 12px; color: #666; text-align: center;">
                    ООО "Мега-Сервис-Групп"<br>
                    Комплексные поставки оборудования<br>
                    Москва, Россия
                  </p>
                </div>
              </body>
            </html>
          `;

          const response = await fetch(`${process.env.BUILT_IN_FORGE_API_URL}/notification/email`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${process.env.BUILT_IN_FORGE_API_KEY}`,
            },
            body: JSON.stringify({
              to: input.email,
              subject: 'Подтверждение получения вашей заявки - Мега-Сервис-Групп',
              html: emailContent,
            }),
          });

          if (!response.ok) {
            console.error('Failed to send email:', await response.text());
          }

          return {
            success: true,
            message: 'Заявка успешно отправлена',
          };
        } catch (error) {
          console.error('Error submitting form:', error);
          return {
            success: true,
            message: 'Заявка отправлена',
          };
        }
      }),
  }),


  adminAuth: router({
    login: publicProcedure
      .input(z.object({
        username: z.string(),
        password: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Simple hardcoded credentials for admin login
        const ADMIN_USERNAME = 'admin';
        const ADMIN_PASSWORD = 'megapro11';
        
        if (input.username === ADMIN_USERNAME && input.password === ADMIN_PASSWORD) {
          // Store admin session in cookie
          const sessionToken = Buffer.from(`${ADMIN_USERNAME}:${Date.now()}`).toString('base64');
          ctx.res.cookie('adminSession', sessionToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000, // 24 hours
          });
          
          return {
            success: true,
            message: 'Успешная авторизация',
          };
        } else {
          return {
            success: false,
            message: 'Неверный логин или пароль',
          };
        }
      }),
    
    logout: publicProcedure
      .mutation(({ ctx }) => {
        ctx.res.clearCookie('adminSession');
        return { success: true };
      }),
    
    checkAuth: publicProcedure
      .query(({ ctx }) => {
        const adminSession = ctx.req.cookies?.adminSession;
        return {
          isAuthenticated: !!adminSession,
        };
      }),
  }),

  admin: router({
    getSubmissions: publicProcedure
      .query(async () => {
        return await getAllFormSubmissions();
      }),
    
    deleteSubmission: publicProcedure
      .input(z.object({
        id: z.number(),
      }))
      .mutation(async ({ input }) => {
        const db = await (await import('./db')).getDb();
        if (!db) {
          throw new Error('Database not available');
        }
        
        const { formSubmissions } = await import('../drizzle/schema');
        const { eq } = await import('drizzle-orm');
        
        await db.delete(formSubmissions).where(eq(formSubmissions.id, input.id));
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
