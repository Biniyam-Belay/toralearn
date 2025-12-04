import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { users, projects } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import Navbar from '@/components/Navbar';
import { createClient } from '@/lib/supabase/server';
import { Github, Twitter, Globe, Calendar, MapPin, CheckCircle, Award } from 'lucide-react';
import Link from 'next/link';
import { ReportModal } from '@/components/ReportModal';

interface UserProfilePageProps {
    params: Promise<{ username: string }>;
}

export default async function UserProfilePage({ params }: UserProfilePageProps) {
    const { username } = await params;

    const profileUser = await db.query.users.findFirst({
        where: eq(users.username, username),
    });

    if (!profileUser) {
        notFound();
    }

    const userProjects = await db.query.projects.findMany({
        where: (projects, { and, eq }) => and(
            eq(projects.userId, profileUser.clerkId),
            eq(projects.isPublic, true)
        ),
        orderBy: [desc(projects.createdAt)],
    });

    const supabase = await createClient();
    const { data: { user: currentUser } } = await supabase.auth.getUser();

    let dbUser = null;
    if (currentUser) {
        // @ts-ignore
        dbUser = await db.query.users.findFirst({
            where: (users, { eq }) => eq(users.clerkId, currentUser.id),
        });
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar user={currentUser} profile={dbUser} />

            <main className="max-w-5xl mx-auto px-6 py-12">
                {/* Profile Header */}
                <div className="flex flex-col md:flex-row gap-8 mb-12">
                    <div className="shrink-0">
                        <div className="w-32 h-32 rounded-full bg-muted overflow-hidden border-4 border-background shadow-lg">
                            {profileUser.avatarUrl ? (
                                <img src={profileUser.avatarUrl} alt={profileUser.name || username} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary text-4xl font-bold">
                                    {(profileUser.name || username)[0].toUpperCase()}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex-1 space-y-4">
                        <div className="flex items-start justify-between">
                            <div>
                                <h1 className="text-3xl font-bold flex items-center gap-2">
                                    {profileUser.name || username}
                                    {profileUser.isVerified && (
                                        <CheckCircle className="w-6 h-6 text-blue-500 fill-blue-500/10" />
                                    )}
                                </h1>
                                <p className="text-muted-foreground text-lg">@{profileUser.username}</p>
                            </div>
                            {currentUser && currentUser.id !== profileUser.clerkId && (
                                <ReportModal targetId={profileUser.clerkId} targetType="user" />
                            )}
                        </div>

                        {profileUser.bio && (
                            <p className="text-foreground/80 leading-relaxed">
                                {profileUser.bio}
                            </p>
                        )}

                        <div className="space-y-3 pt-4 border-t border-border">
                            {profileUser.website && (
                                <a href={profileUser.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                                    <Globe size={16} />
                                    <span className="truncate">{profileUser.website.replace(/^https?:\/\//, '')}</span>
                                </a>
                            )}
                            {profileUser.githubHandle && (
                                <a href={`https://github.com/${profileUser.githubHandle}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                                    <Github size={16} />
                                    <span>{profileUser.githubHandle}</span>
                                </a>
                            )}
                            {profileUser.twitterHandle && (
                                <a href={`https://twitter.com/${profileUser.twitterHandle}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                                    <Twitter size={16} />
                                    <span>{profileUser.twitterHandle}</span>
                                </a>
                            )}
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Calendar size={16} />
                                <span>Joined {new Date(profileUser.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 gap-4 pt-6">
                            <div className="p-4 rounded-xl bg-muted/30 border border-border text-center">
                                <div className="text-2xl font-bold text-primary">{profileUser.xp}</div>
                                <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium">XP Earned</div>
                            </div>
                            <div className="p-4 rounded-xl bg-muted/30 border border-border text-center">
                                <div className="text-2xl font-bold text-green-500">{userProjects.length}</div>
                                <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Projects</div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="flex-1">
                        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                            <Award className="text-primary" />
                            Showcase
                        </h2>

                        {userProjects.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6">
                                {userProjects.map((project) => (
                                    <Link key={project.id} href={`/project/${project.id}`} className="group block">
                                        <div className="p-6 rounded-xl border border-border bg-card hover:border-primary/50 transition-all hover:shadow-lg">
                                            <h3 className="text-lg font-semibold group-hover:text-primary transition-colors mb-2">
                                                {project.name}
                                            </h3>
                                            <p className="text-muted-foreground line-clamp-2 mb-4">
                                                {project.northStar || "No description provided."}
                                            </p>
                                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                                <span className="bg-secondary px-2 py-1 rounded-md text-secondary-foreground">
                                                    {project.rigour || "Project"}
                                                </span>
                                                <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-muted/10 rounded-xl border border-border border-dashed">
                                <p className="text-muted-foreground">No public projects yet.</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
