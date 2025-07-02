import { NextResponse } from 'next/server';
import { readFileSync } from 'fs';
import { join } from 'path';

export async function GET() {
  try {
    // Path to your template file in the public directory
    const templatePath = join(process.cwd(), 'public', 'comp-dcf-aswath-damodaran.xlsx');
    
    // Read the file
    const fileBuffer = readFileSync(templatePath);
    
    // Return the file
    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="comp-dcf-aswatch-damodaran.xlsx"'
      }
    });
  } catch (error) {
    console.error('Error serving template:', error);
    return NextResponse.json({ error: 'Template file not found' }, { status: 404 });
  }
} 