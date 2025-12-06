import fs from 'fs';
import path from 'path';

const filesToCheck = [
    'app/layout.tsx',
    'components/providers/UIProvider.tsx',
    'components/ui/Toast.tsx',
    'components/admin/DeleteButton.tsx'
];

console.log('Verifying global UI implementation...');

let hasErrors = false;

filesToCheck.forEach(file => {
    const filePath = path.join(process.cwd(), file);
    if (!fs.existsSync(filePath)) {
        console.error(`❌ File not found: ${file}`);
        hasErrors = true;
    } else {
        const content = fs.readFileSync(filePath, 'utf-8');
        if (file === 'app/layout.tsx') {
            if (!content.includes('UIProvider')) {
                console.error(`❌ UIProvider not found in ${file}`);
                hasErrors = true;
            }
        }
        if (file === 'components/admin/DeleteButton.tsx') {
            if (!content.includes('useConfirm') || !content.includes('useToast')) {
                console.error(`❌ Global hooks not found in ${file}`);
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
