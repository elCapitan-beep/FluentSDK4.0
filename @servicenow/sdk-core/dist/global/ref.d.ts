declare global {
    namespace Now {
        function ref(table: string, keys: {
            [key: string]: string;
        }): any;
        function ref(table: string, guid: string, keys?: {
            [key: string]: string;
        }): any;
    }
}
export {};
