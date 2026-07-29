export interface AuthenticatedUser {
    id: string;
    email?: string;
    createdAt?: string;
}

export interface UserProfile {
    id: string;
    fullName?: string;
    avatarUrl?: string;
}
