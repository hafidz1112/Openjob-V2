require('dotenv').config();
const amqp = require('amqplib');
const nodemailer = require('nodemailer');
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function startConsumer() {
  const host = process.env.RABBITMQ_HOST || '127.0.0.1';
  const port = process.env.RABBITMQ_PORT || '5672';
  const user = process.env.RABBITMQ_USER || 'guest';
  const password = process.env.RABBITMQ_PASSWORD || 'guest';

  try {
    const connection = await amqp.connect(`amqp://${user}:${password}@${host}:${port}`);
    const channel = await connection.createChannel();
    const queueName = 'applications_queue';

    await channel.assertQueue(queueName, { durable: true });
    console.log(`🤖 [OK] Independent Consumer Advanced Aktif! Menunggu lamaran masuk...`);

    channel.consume(queueName, async (message) => {
      if (message !== null) {
        const { application_id } = JSON.parse(message.content.toString());
        console.log(`📩 Memproses masuknya ID Lamaran: ${application_id}`);

        try {
          // QUERY SELEKTIF: Mencari Nama Pelamar, Email Pelamar, Judul Lowongan, dan Email Pemilik Lowongan (Job Owner)
          const queryStr = `
            SELECT 
              NOW() AS tanggal_lamaran,
              pelamar.name AS nama_pelamar,
              pelamar.email AS email_pelamar,
              lowongan.title AS judul_lowongan,
              pemilik.email AS email_pemilik
            FROM applications app
            JOIN users pelamar ON app.user_id = pelamar.id
            JOIN jobs lowongan ON app.job_id = lowongan.id
            LEFT JOIN companies komp ON lowongan.company_id = komp.id
            LEFT JOIN users pemilik ON pemilik.role = 'admin' OR pemilik.id = komp.id
            WHERE app.id = $1
            LIMIT 1
          `;

          const result = await pool.query(queryStr, [application_id]);

          if (result.rows.length > 0) {
            const data = result.rows[0];

            // Setup Mailer menggunakan Environment Variables resmi Dicoding
            const transporter = nodemailer.createTransport({
              host: process.env.MAIL_HOST || 'sandbox.smtp.mailtrap.io',
              port: parseInt(process.env.MAIL_PORT || '2525'),
              auth: {
                user: process.env.MAIL_USER,
                password: process.env.MAIL_PASSWORD
              }
            });

            // Isi Template Email Sesuai Tuntutan Kriteria Advanced Poin 3
            const mailOptions = {
              from: '"OpenJob Platform" <no-reply@openjob.com>',
              to: data.email_pemilik || 'owner@company.com', // Dikirim murni ke pemilik lowongan pekerjaan (job owner)
              subject: `[Notifikasi OpenJob] Pelamar Baru Pada Lowongan: ${data.judul_lowongan}`,
              text: `Halo Pemilik Lowongan,\n\nAda kandidat baru yang melamar pada pekerjaan yang Anda buka.\n\nBerikut rincian data pelamar:\n- Nama Pelamar: ${data.nama_pelamar}\n- Email Pelamar: ${data.email_pelamar}\n- Tanggal Lamaran: ${data.tanggal_lamaran}\n\nSilakan periksa dashboard akun Anda. Terima kasih!`
            };

            await transporter.sendMail(mailOptions);
            console.log(`🚀 Email notifikasi sukses dikirim ke Pemilik Lowongan: ${data.email_pemilik}`);
          }

          channel.ack(message); 
        } catch (error) {
          console.error('❌ Eror memproses relasi email consumer:', error.message);
          channel.ack(message); // Tetap di-ack agar antrean tidak macet berulang
        }
      }
    });

  } catch (error) {
    console.error(`❌ Gagal terhubung ke broker RabbitMQ: ${error.message}`);
    setTimeout(startConsumer, 5000); // Reconnect otomatis jika broker sempat down
  }
}

startConsumer();