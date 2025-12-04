'use client';

import { useState } from 'react';
import { updateProfile } from '@/app/actions/profile-actions';
import { Loader2, Save } from 'lucide-react';

interface User {
    username: string | null;
    name: string | null;
    bio: string | null;
    website: string | null;
    twitterHandle: string | null;
    githubHandle: string | null;
}

interface ProfileFormProps {
    user: User;
}

export default function ProfileForm({ user }: ProfileFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const handleSubmit = async (formData: FormData) => {
        setIsLoading(true);
        setMessage(null);

        try {
            const result = await updateProfile(formData);
            if (result.error) {
                setMessage({ type: 'error', text: result.error });
            } else {
                setMessage({ type: 'success', text: 'Profile updated successfully!' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Something went wrong. Please try again.' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form action={handleSubmit} className="space-y-6">
            <div className="space-y-2">
                <label htmlFor="username" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                    Username
                </label>
                <div className="flex rounded-md shadow-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                    <span className="flex select-none items-center pl-3 text-muted-foreground sm:text-sm">toralearn.com/u/</span>
                    <input
                        type="text"
                        name="username"
                        id="username"
                        defaultValue={user.username || ''}
                        className="flex-1 block w-full rounded-none rounded-r-md border-0 bg-transparent py-1.5 pl-1 text-foreground placeholder:text-muted-foreground focus:ring-0 sm:text-sm sm:leading-6"
                        placeholder="johndoe"
                        required
                        minLength={3}
                        maxLength={20}
                        pattern="^[a-zA-Z0-9_]+$"
                        title="Username can only contain letters, numbers, and underscores."
                    />
                </div>
                <p className="text-[0.8rem] text-muted-foreground">
                    This is your public display name. It can be your real name or a pseudonym.
                </p>
            </div>

            <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium leading-none">
                    Display Name
                </label>
                <input
                    type="text"
                    name="name"
                    id="name"
                    defaultValue={user.name || ''}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="John Doe"
                />
            </div>

            <div className="space-y-2">
                <label htmlFor="bio" className="text-sm font-medium leading-none">
                    Bio
                </label>
                <textarea
                    name="bio"
                    id="bio"
                    defaultValue={user.bio || ''}
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Tell us a little bit about yourself"
                    maxLength={160}
                />
                <p className="text-[0.8rem] text-muted-foreground text-right">
                    Max 160 characters
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label htmlFor="website" className="text-sm font-medium leading-none">
                        Website
                    </label>
                    <input
                        type="url"
                        name="website"
                        id="website"
                        defaultValue={user.website || ''}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder="https://example.com"
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="twitterHandle" className="text-sm font-medium leading-none">
                        Twitter Handle
                    </label>
                    <div className="relative">
                        <span className="absolute left-3 top-2.5 text-muted-foreground text-sm">@</span>
                        <input
                            type="text"
                            name="twitterHandle"
                            id="twitterHandle"
                            defaultValue={user.twitterHandle || ''}
                            className="flex h-10 w-full rounded-md border border-input bg-background pl-8 pr-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder="username"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label htmlFor="githubHandle" className="text-sm font-medium leading-none">
                        GitHub Handle
                    </label>
                    <div className="relative">
                        <span className="absolute left-3 top-2.5 text-muted-foreground text-sm">@</span>
                        <input
                            type="text"
                            name="githubHandle"
                            id="githubHandle"
                            defaultValue={user.githubHandle || ''}
                            className="flex h-10 w-full rounded-md border border-input bg-background pl-8 pr-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder="username"
                        />
                    </div>
                </div>
            </div>

            {message && (
                <div className={`p-3 rounded-md text-sm font-medium ${message.type === 'success' ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'}`}>
                    {message.text}
                </div>
            )}

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Save className="mr-2 h-4 w-4" />
                            Save Changes
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}
