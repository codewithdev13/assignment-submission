const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Create transporter
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  // Define email options
  const message = {
    from: `Assignment System <${process.env.EMAIL_USER}>`,
    to: options.email,
    subject: options.subject,
    html: options.html,
  };

  // Always log email details in development
  console.log('\n📧 EMAIL NOTIFICATION:');
  console.log('📧 To:', options.email);
  console.log('📧 Subject:', options.subject);
  console.log('📧 Email simulated in development mode\n');
  
  // Return success without actually sending
  return { messageId: 'dev-simulation', status: 'simulated' };
};

// Email templates
const getResetPasswordEmail = (resetUrl, name) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }
            .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 30px;
                text-align: center;
                border-radius: 10px 10px 0 0;
            }
            .content {
                background: #f9f9f9;
                padding: 30px;
                border-radius: 0 0 10px 10px;
                border: 1px solid #ddd;
            }
            .button {
                display: inline-block;
                background: #667eea;
                color: white;
                padding: 12px 30px;
                text-decoration: none;
                border-radius: 5px;
                margin: 20px 0;
                font-weight: bold;
            }
            .button:hover {
                background: #5a6fd8;
            }
            .warning {
                background: #fff3cd;
                color: #856404;
                padding: 15px;
                border-radius: 5px;
                margin: 20px 0;
                border: 1px solid #ffeaa7;
            }
            .footer {
                text-align: center;
                margin-top: 30px;
                color: #666;
                font-size: 12px;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🔒 Password Reset Request</h1>
        </div>
        <div class="content">
            <p>Hi ${name},</p>
            <p>We received a request to reset your password for your Assignment Submission System account.</p>
            <p>Click the button below to reset your password:</p>
            <div style="text-align: center;">
                <a href="${resetUrl}" class="button">Reset Password</a>
            </div>
            <div class="warning">
                <p><strong>⚠️ Important:</strong></p>
                <ul>
                    <li>This link will expire in 10 minutes</li>
                    <li>If you didn't request this reset, please ignore this email</li>
                    <li>Never share this link with anyone</li>
                </ul>
            </div>
            <p>Or copy and paste this URL into your browser:</p>
            <p style="word-break: break-all; color: #667eea;">${resetUrl}</p>
        </div>
        <div class="footer">
            <p>&copy; 2025 Assignment Submission System. All rights reserved.</p>
        </div>
    </body>
    </html>
  `;
};

const getWelcomeEmail = (name, role, loginUrl) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }
            .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 30px;
                text-align: center;
                border-radius: 10px 10px 0 0;
            }
            .content {
                background: #f9f9f9;
                padding: 30px;
                border-radius: 0 0 10px 10px;
                border: 1px solid #ddd;
            }
            .button {
                display: inline-block;
                background: #667eea;
                color: white;
                padding: 12px 30px;
                text-decoration: none;
                border-radius: 5px;
                margin: 20px 0;
                font-weight: bold;
            }
            .features {
                background: white;
                padding: 20px;
                border-radius: 5px;
                margin: 20px 0;
            }
            .footer {
                text-align: center;
                margin-top: 30px;
                color: #666;
                font-size: 12px;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🎉 Welcome to Assignment Submission System!</h1>
        </div>
        <div class="content">
            <p>Hello ${name},</p>
            <p>Welcome to the Assignment Submission System! Your account has been created successfully as a <strong>${role}</strong>.</p>
            
            <div class="features">
                <h3>🚀 What you can do:</h3>
                ${role === 'admin' ? `
                    <ul>
                        <li>📝 Create and manage assignments</li>
                        <li>👥 View all student submissions</li>
                        <li>✅ Grade assignments and provide feedback</li>
                        <li>📊 Track submission statistics</li>
                        <li>🔄 Update submission statuses</li>
                    </ul>
                ` : `
                    <ul>
                        <li>📚 View available assignments</li>
                        <li>📤 Submit assignments with text and files</li>
                        <li>✏️ Edit submissions before deadline</li>
                        <li>👀 View grades and feedback</li>
                        <li>📈 Track your submission history</li>
                    </ul>
                `}
            </div>
            
            <div style="text-align: center;">
                <a href="${loginUrl}" class="button">Login to Your Account</a>
            </div>
            
            <p>If you have any questions or need assistance, feel free to contact our support team.</p>
        </div>
        <div class="footer">
            <p>&copy; 2025 Assignment Submission System. All rights reserved.</p>
        </div>
    </body>
    </html>
  `;
};

const getFeedbackEmail = (studentName, assignmentTitle, feedback, teacherName, loginUrl) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Assignment Feedback</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }
            .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 30px;
                text-align: center;
                border-radius: 10px 10px 0 0;
            }
            .content {
                background: #f9f9f9;
                padding: 30px;
                border-radius: 0 0 10px 10px;
                border: 1px solid #ddd;
            }
            .feedback-box {
                background: white;
                padding: 20px;
                border-radius: 5px;
                margin: 20px 0;
                border-left: 4px solid #667eea;
            }
            .button {
                display: inline-block;
                background: #667eea;
                color: white;
                padding: 12px 30px;
                text-decoration: none;
                border-radius: 5px;
                margin: 20px 0;
                font-weight: bold;
            }
            .footer {
                text-align: center;
                margin-top: 30px;
                color: #666;
                font-size: 12px;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>📝 New Assignment Feedback</h1>
        </div>
        <div class="content">
            <p>Hi ${studentName},</p>
            <p>You have received new feedback on your assignment submission for <strong>${assignmentTitle}</strong>.</p>
            
            <div class="feedback-box">
                <h3>💬 Feedback from ${teacherName}:</h3>
                <p>${feedback}</p>
            </div>
            
            <p>You can view your complete submission and all feedback by logging into your account.</p>
            
            <div style="text-align: center;">
                <a href="${loginUrl}" class="button">View Assignment</a>
            </div>
        </div>
        <div class="footer">
            <p>&copy; 2025 Assignment Submission System. All rights reserved.</p>
        </div>
    </body>
    </html>
  `;
};

const getGradingEmail = (studentName, assignmentTitle, marks, maxMarks, comments, teacherName, loginUrl) => {
  const percentage = ((marks / maxMarks) * 100).toFixed(1);
  const gradeColor = percentage >= 80 ? '#28a745' : percentage >= 60 ? '#ffc107' : '#dc3545';
  
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Assignment Graded</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }
            .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 30px;
                text-align: center;
                border-radius: 10px 10px 0 0;
            }
            .content {
                background: #f9f9f9;
                padding: 30px;
                border-radius: 0 0 10px 10px;
                border: 1px solid #ddd;
            }
            .grade-box {
                background: white;
                padding: 25px;
                border-radius: 10px;
                margin: 20px 0;
                text-align: center;
                border: 2px solid ${gradeColor};
            }
            .grade-score {
                font-size: 2.5em;
                font-weight: bold;
                color: ${gradeColor};
                margin: 10px 0;
            }
            .comments-box {
                background: white;
                padding: 20px;
                border-radius: 5px;
                margin: 20px 0;
                border-left: 4px solid #667eea;
            }
            .button {
                display: inline-block;
                background: #667eea;
                color: white;
                padding: 12px 30px;
                text-decoration: none;
                border-radius: 5px;
                margin: 20px 0;
                font-weight: bold;
            }
            .footer {
                text-align: center;
                margin-top: 30px;
                color: #666;
                font-size: 12px;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>📊 Assignment Graded</h1>
        </div>
        <div class="content">
            <p>Hi ${studentName},</p>
            <p>Your assignment <strong>${assignmentTitle}</strong> has been graded by ${teacherName}.</p>
            
            <div class="grade-box">
                <h3>Your Grade</h3>
                <div class="grade-score">${marks}/${maxMarks}</div>
                <p style="font-size: 1.2em; color: ${gradeColor}; font-weight: bold;">${percentage}%</p>
            </div>
            
            ${comments ? `
            <div class="comments-box">
                <h3>💬 Teacher's Comments:</h3>
                <p>${comments}</p>
            </div>
            ` : ''}
            
            <p>You can view your complete submission and detailed feedback by logging into your account.</p>
            
            <div style="text-align: center;">
                <a href="${loginUrl}" class="button">View Assignment</a>
            </div>
        </div>
        <div class="footer">
            <p>&copy; 2025 Assignment Submission System. All rights reserved.</p>
        </div>
    </body>
    </html>
  `;
};

module.exports = {
  sendEmail,
  getResetPasswordEmail,
  getWelcomeEmail,
  getFeedbackEmail,
  getGradingEmail,
};
