import fs from 'fs';
import path from 'path';

const filesToCheck = [
    'app/admin/page.tsx',
    'app/admin/interview/page.tsx',
    'app/admin/interview/[trackId]/page.tsx',
    'components/admin/DeleteButton.tsx',
    'components/ui/ConfirmModal.tsx',
    'app/admin/actions.ts'
];

console.log('Verifying deletion implementation...');

let hasErrors = false;

filesToCheck.forEach(file => {
    const filePath = path.join(process.cwd(), file);
    if (!fs.existsSync(filePath)) {
        console.error(`❌ File not found: ${file}`);
        hasErrors = true;
    } else {
        const content = fs.readFileSync(filePath, 'utf-8');
        if (file.endsWith('.tsx')) {
            if (content.includes('DeleteButton') && !content.includes('import DeleteButton')) {
                console.error(`❌ Missing import for DeleteButton in ${file}`);
                hasErrors = true;
            }
        }
        console.log(`✅ Checked ${file}`);
    }
});

if (hasErrors) {
    console.error('Verification failed!');
    process.exit(1);
} else {
    console.log('Verification passed!');
}
