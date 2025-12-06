import fs from 'fs';
import path from 'path';

const fileToCheck = 'components/project/DeleteProjectButton.tsx';

console.log('Verifying DeleteProjectButton refactor...');

const filePath = path.join(process.cwd(), fileToCheck);
if (!fs.existsSync(filePath)) {
    console.error(`❌ File not found: ${fileToCheck}`);
    process.exit(1);
}

const content = fs.readFileSync(filePath, 'utf-8');

let hasErrors = false;

if (!content.includes('useConfirm') || !content.includes('useToast')) {
    console.error(`❌ Global hooks not found in ${fileToCheck}`);
    hasErrors = true;
}

if (content.includes('window.confirm') || content.includes('confirm(')) {
    // Check if it's the hook usage "confirm({" or the window one "confirm("
    // My refactor uses confirm({ ... })
    // The old one used confirm(`...`)
    if (content.includes('confirm(`') || content.includes("confirm('")) {
        console.error(`❌ window.confirm likely still present in ${fileToCheck}`);
        hasErrors = true;
    }
}

if (content.includes('alert(')) {
    console.error(`❌ alert() found in ${fileToCheck}`);
    hasErrors = true;
}

if (hasErrors) {
    console.error('Verification failed!');
    process.exit(1);
} else {
    console.log('Verification passed!');
}
