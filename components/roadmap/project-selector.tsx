'use client';

import { useState } from 'react';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

const FRAMEWORKS = [
    {
        framework: 'Playwright',
        languages: ['TypeScript', 'JavaScript', 'Python']
    },
    {
        framework: 'Selenium',
        languages: ['Java']
    },
    {
        framework: 'Cypress',
        languages: ['TypeScript', 'JavaScript']
    },
    {
        framework: 'RobotFramework',
        languages: ['Python']
    },
    {
        framework: 'PyTest',
        languages: ['Python']
    }
];

export function ProjectSelector({ onAssignProject, isAnyAssigned }: { onAssignProject: (title: string, link: string, targetKeyword: 'scratch' | 'api') => void, isAnyAssigned: boolean }) {
    const [framework, setFramework] = useState<string>('');
    const [language, setLanguage] = useState<string>('');

    // Save to local storage
    const handleFrameworkChange = (val: string) => {
        setFramework(val);
        setLanguage(''); // Reset language when framework changes
    };

    const handleLanguageChange = (val: string) => {
        setLanguage(val);
    };

    const availableLanguages = FRAMEWORKS.find(f => f.framework === framework)?.languages || [];

    // Only show projects if Tech Stack is selected
    const showProjects = framework && language;

    return (
        <div className="mb-6 space-y-4">
            {/* Tech Stack Selection */}
            <div className={`p-4 rounded-lg bg-primary/5 border border-primary/20 space-y-4 transition-opacity ${isAnyAssigned ? 'opacity-80' : ''}`}>
                <div>
                    <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">
                        Choose your Tech Stack
                    </Label>
                    <div className="grid grid-cols-2 gap-4">
                        <Select value={framework} onValueChange={handleFrameworkChange} disabled={isAnyAssigned}>
                            <SelectTrigger className="bg-background">
                                <SelectValue placeholder="Select Framework" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Frameworks</SelectLabel>
                                    {FRAMEWORKS.map(f => (
                                        <SelectItem key={f.framework} value={f.framework}>
                                            {f.framework}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>

                        <Select value={language} onValueChange={handleLanguageChange} disabled={!framework || isAnyAssigned}>
                            <SelectTrigger className="bg-background">
                                <SelectValue placeholder="Select Language" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Languages</SelectLabel>
                                    {availableLanguages.map(l => (
                                        <SelectItem key={l} value={l}>
                                            {l}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>

            {/* Recommended Projects List */}
            {showProjects && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                    <Label className="text-xs uppercase tracking-wider text-muted-foreground ml-1">
                        Recommended Projects
                    </Label>

                    {/* Project 1: The Internet */}
                    <div className="flex items-center justify-between p-3 bg-background/50 rounded-md border border-white/5 hover:border-primary/20 transition-colors">
                        <div className="text-sm">
                            <div className="font-semibold text-foreground">The Internet (Heroku)</div>
                            <div className="text-xs text-muted-foreground">Best for UI Automation practice</div>
                        </div>
                        <Button
                            size="sm"
                            onClick={() => onAssignProject('The Internet (Heroku)', 'https://the-internet.herokuapp.com/', 'scratch')}
                            disabled={isAnyAssigned}
                            className="h-8 text-xs bg-secondary/80 hover:bg-secondary text-secondary-foreground disabled:opacity-50"
                        >
                            {isAnyAssigned ? 'Assigned' : 'Practice this'}
                        </Button>
                    </div>

                    {/* Project 2: Pet Store API */}
                    <div className="flex items-center justify-between p-3 bg-background/50 rounded-md border border-white/5 hover:border-primary/20 transition-colors">
                        <div className="text-sm">
                            <div className="font-semibold text-foreground">Pet Store API</div>
                            <div className="text-xs text-muted-foreground">Best for API Testing practice</div>
                        </div>
                        <Button
                            size="sm"
                            onClick={() => onAssignProject('Pet Store API', 'https://petstore.swagger.io/', 'api')}
                            disabled={isAnyAssigned}
                            className="h-8 text-xs bg-secondary/80 hover:bg-secondary text-secondary-foreground disabled:opacity-50"
                        >
                            {isAnyAssigned ? 'Assigned' : 'Practice this'}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
