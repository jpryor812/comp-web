# DCF Builder - Spreadsheet Download/Upload System Setup

This system allows users to download a DCF template, fill it out, and upload their completed models for viewing and storage.

## 🚀 Quick Setup

### 1. Place Your Template File
- Put your DCF template Excel file in the `public` folder
- Name it `comp-dcf-aswatch-damodaran.xlsx` (or update the filename in the API)
- The file should be in `.xlsx` or `.xls` format

### 2. Database Setup
Run the SQL commands in `dcf-database-setup.sql` in your Supabase SQL editor:

```bash
# Navigate to your Supabase dashboard
# Go to SQL Editor
# Copy and paste the contents of dcf-database-setup.sql
# Run the queries
```

### 3. Storage Bucket Setup
**Option A: Through Supabase Dashboard (Recommended)**
1. Go to your Supabase dashboard
2. Navigate to Storage
3. Create a new bucket named `dcf-spreadsheets`
4. Set it as **Private** (not public)

**Option B: Through SQL (if Option A doesn't work)**
The SQL in step 2 includes bucket creation, but you may need to create it manually.

### 4. Dependencies
The required packages should already be installed:
```bash
npm install xlsx file-saver
```

## 📁 File Structure Created

```
/app/api/dcf-spreadsheets/
├── download-template/route.ts   # Downloads your template
├── upload/route.ts             # Handles file uploads
└── submissions/route.ts        # Fetches user submissions

/public/
└── comp-dcf-aswatch-damodaran.xlsx          # Your template file

dcf-database-setup.sql         # Database setup script
```

## 🔧 How It Works

### For Users:
1. **Download**: Click "Download DCF Template" to get your Excel template
2. **Edit**: Fill out the template with their financial analysis
3. **Upload**: Use the upload form to submit their completed DCF
4. **View**: See their previous submissions and download them again

### For You:
- All uploaded files are stored securely in Supabase Storage
- File metadata is tracked in the `dcf_submissions` table
- Each user can only see/access their own files (Row Level Security)
- Files are validated to ensure they're Excel files with DCF content

## 🗃️ Database Schema

### `dcf_submissions` table:
- `id` - Unique identifier
- `user_id` - References the user who uploaded
- `filename` - Stored filename (with timestamp)
- `original_filename` - Original file name
- `company_name` - Optional company name from form
- `file_size` - File size in bytes
- `storage_path` - Path in Supabase Storage
- `created_at` / `updated_at` - Timestamps

## 🔒 Security Features

- **Row Level Security**: Users can only access their own files
- **File Validation**: Only Excel files are accepted
- **Content Validation**: Basic check for DCF-related keywords
- **Signed URLs**: Temporary download links (1 hour expiry)
- **Private Storage**: Files are not publicly accessible

## 🎨 UI Features

- **Three Tabs**: Video, Spreadsheet View, Upload
- **Download Button**: One-click template download
- **Upload Form**: Drag-and-drop or click to upload
- **Company Name Field**: Optional metadata
- **Upload Status**: Real-time feedback
- **Submissions List**: View and re-download previous uploads
- **File Information**: Size, date, company name display

## 🔧 Customization

### Change Template Filename
Update in `/app/api/dcf-spreadsheets/download-template/route.ts`:
```typescript
const templatePath = join(process.cwd(), 'public', 'YOUR_FILENAME.xlsx');
```

### Modify File Validation
Update in `/app/api/dcf-spreadsheets/upload/route.ts`:
```typescript
const dcfKeywords = ['revenue', 'cash flow', 'valuation', 'discount'];
```

### Adjust Storage Bucket Name
Update in multiple files if you want a different bucket name:
- `/app/api/dcf-spreadsheets/upload/route.ts`
- `/app/api/dcf-spreadsheets/submissions/route.ts`
- `dcf-database-setup.sql`

## 🐛 Troubleshooting

### Template Download Not Working
- Ensure `comp-dcf-aswatch-damodaran.xlsx` exists in `/public/` folder
- Check file permissions
- Verify filename matches the code

### Upload Failing
- Check Supabase storage bucket exists and is named `dcf-spreadsheets`
- Verify database table `dcf_submissions` exists
- Check Row Level Security policies are applied
- Ensure user is logged in

### Files Not Displaying
- Check if the submissions API is working: `/api/dcf-spreadsheets/submissions?userId=USER_ID`
- Verify storage policies allow reading files
- Check if signed URL generation is working

### Database Errors
- Run the SQL setup again
- Check if the `profiles` table exists (referenced in the view)
- Verify user authentication is working

## 📝 Next Steps

1. **Add your template file** to the `public` folder
2. **Run the database setup** SQL
3. **Create the storage bucket** 
4. **Test the system** with a sample upload
5. **Customize the UI** if needed

## 🎯 Features You Can Add

- **Email notifications** when files are uploaded
- **File size limits** and better validation
- **Batch download** of multiple submissions
- **Admin dashboard** to view all submissions
- **File preview** without downloading
- **Comments/feedback** system on submissions
- **Export to PDF** functionality
- **Template versioning** system

The system is now ready to use! Users can download your template, work on it offline, and upload their completed DCF models. 