export interface TaskField {
    key: string;
    label: string;
    placeholder?: string | null;
    value?: string; // Current user value
}

export interface Task {
    id: number;
    nodeId: number;
    content: string;
    isRequired: boolean | null;
    isCompleted: boolean;
    type: 'checkbox' | 'text' | 'complex' | string | null;
    userAnswer?: string | null;
    metadata?: string | null;
    fields?: TaskField[];
    applicationContextId?: number | null;
}
