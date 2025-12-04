import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { users, projects } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { Github, Twitter, Globe, Calendar, MapPin, Award } from 'lucide-react';
import Link from 'next/link';

interface ProfilePageProps {
    params: Promise<{ username: string }>;
}

export default async function ProfilePage({ params }: ProfilePageProps) {
    const { username } = await params;

    // Fetch user by username
    const user = await db.query.users.findFirst({
        where: eq(users.username, username),
    });

    if (!user) {
        notFound();
    }

    // Fetch user's public projects
    const userProjects = await db.query.projects.findMany({
        where: (projects, { and, eq }) => and(
            eq(projects.userId, user.clerkId),
            eq(projects.isPublic, true)
        ),
        orderBy: [desc(projects.createdAt)],
    });

    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Header / Banner */}
            <div className="h-48 bg-gradient-to-r from-primary/20 to-purple-500/20 w-full relative">
                <div className="absolute -bottom-16 left-8 sm:left-16">
                    <div className="w-32 h-32 rounded-full border-4 border-background bg-muted flex items-center justify-center overflow-hidden shadow-xl">
                        {user.avatarUrl ? (
                            <img src={user.avatarUrl} alt={user.name || username} className="w-full h-full object-cover" />
                        ) : (
                            <div className="text-4xl font-bold text-muted-foreground uppercase">
                                {(user.name || username)[0]}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-8 sm:px-16 pt-20 pb-12">
                <div className="flex flex-col md:flex-row gap-12">
                    {/* Sidebar Info */}
                    <div className="w-full md:w-1/3 space-y-6">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">{user.name}</h1>
                            <p className="text-lg text-muted-foreground">@{user.username}</p>
                        </div>

                        {user.bio && (
                            <p className="text-foreground/80 leading-relaxed">
                                {user.bio}
                            </p>
                        )}

                        <div className="space-y-3 pt-4 border-t border-border">
                            {user.website && (
                                <a href={user.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                                    <Globe size={16} />
                                    <span className="truncate">{user.website.replace(/^https?:\/\//, '')}</span>
                                </a>
                            )}
                            {user.githubHandle && (
                                <a href={`https://github.com/${user.githubHandle}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                                    <Github size={16} />
                                    <span>{user.githubHandle}</span>
                                </a>
                            )}
                            {user.twitterHandle && (
                                <a href={`https://twitter.com/${user.twitterHandle}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                                    <Twitter size={16} />
                                    <span>{user.twitterHandle}</span>
                                </a>
                            )}
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Calendar size={16} />
                                <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 gap-4 pt-6">
                            <div className="p-4 rounded-xl bg-muted/30 border border-border text-center">
                                <div className="text-2xl font-bold text-primary">{user.xp}</div>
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
            </div>
        </div>
    );
}
