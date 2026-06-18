import React from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink, MessageCircle, Lock } from 'lucide-react';

const statusConfig = {
    development: { text: 'In Development', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300', icon: Lock },
    review_open: { text: 'Open for Review', color: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300', icon: MessageCircle },
    approved: { text: 'Approved', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300', icon: null },
    archived: { text: 'Archived', color: 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300', icon: null },
};

export default function WebsitePagePreview({ page, onSelectPage }) {
    const config = statusConfig[page.feedback_status] || statusConfig.development;

    return (
        <Card className="bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 group hover:shadow-lg transition-shadow">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <CardTitle className="text-lg font-semibold text-slate-800 dark:text-white">{page.title}</CardTitle>
                    <Badge className={config.color}>{config.text}</Badge>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 pt-1">{page.description}</p>
            </CardHeader>
            <CardContent>
                <div className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden border dark:border-slate-700">
                    <img src={page.preview_image_url} alt={`Preview of ${page.title}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
            </CardContent>
            <CardFooter className="flex justify-between">
                <Button variant="outline" size="sm" onClick={() => onSelectPage(page)}>
                    {config.icon && <config.icon className="w-4 h-4 mr-2" />}
                    {page.feedback_status === 'review_open' ? 'Leave Feedback' : 'View Details'}
                </Button>
                <a href={page.live_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="ghost" size="sm">
                        Live Preview <ExternalLink className="w-4 h-4 ml-2" />
                    </Button>
                </a>
            </CardFooter>
        </Card>
    );
}