
export interface Shuttle {
    id: string;
    name: string;
    position: [number, number];
    occupancy: 'Low' | 'Medium' | 'High';
    status: 'Moving' | 'Stopped' | 'At Station';
    nextStop: string;
    heading: number;
}

const KABALE_UNIVERSITY: [number, number] = [-1.2464, 29.9880];
const KABALE_TOWN: [number, number] = [-1.2589, 29.9832];

// Simplified simulation points for the route
const ROUTE_POINTS: [number, number][] = [
    KABALE_UNIVERSITY,
    [-1.2480, 29.9870],
    [-1.2510, 29.9860],
    [-1.2540, 29.9850],
    [-1.2570, 29.9840],
    KABALE_TOWN
];

let shuttleState: Shuttle[] = [
    {
        id: 'SH-01',
        name: 'Hill Runner',
        position: KABALE_UNIVERSITY,
        occupancy: 'Low',
        status: 'At Station',
        nextStop: 'Faculty of Engineering',
        heading: 0
    },
    {
        id: 'SH-02',
        name: 'Town Link',
        position: KABALE_TOWN,
        occupancy: 'High',
        status: 'Moving',
        nextStop: 'Main Gate',
        heading: 180
    }
];

/**
 * Simulates shuttle movement. In a real app, this would be a socket or high-freq polling.
 */
export const getLiveShuttles = async (): Promise<Shuttle[]> => {
    // Update logic to simulate movement
    shuttleState = shuttleState.map(shuttle => {
        const isSH01 = shuttle.id === 'SH-01';

        // Very simple jitter/movement for demo purposes
        const newLat = shuttle.position[0] + (Math.random() - 0.5) * 0.0005;
        const newLng = shuttle.position[1] + (Math.random() - 0.5) * 0.0005;

        // Randomly update occupancy for dynamism
        const occupancies: Shuttle['occupancy'][] = ['Low', 'Medium', 'High'];
        const randomOcc = Math.random() > 0.9 ? occupancies[Math.floor(Math.random() * 3)] : shuttle.occupancy;

        return {
            ...shuttle,
            position: [newLat, newLng],
            occupancy: randomOcc as any,
            status: Math.random() > 0.8 ? 'Stopped' : 'Moving'
        };
    });

    return [...shuttleState];
};
