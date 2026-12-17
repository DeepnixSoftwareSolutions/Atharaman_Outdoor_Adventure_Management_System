import {
    ChevronDown,
    Filter,
    Search
} from 'lucide-react';


export default function SearchAndFilter({
    searchTerm,
    onSearchChange,
    selectedFilter,
    onFilterChange,
    filterOptions = [],
    placeholder = 'Search...',
    filterLabel = 'All',
    showFilter = true,
}) {

    return (

        <div className="w-full">

            <div className="flex flex-col gap-6 md:flex-row">


                {/* Search */}

                <div className="group relative flex-1">

                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5">

                        <Search
                            className="size-5 text-gray-400 transition-colors group-focus-within:text-emerald-500"
                        />

                    </div>


                    <input
                        type="text"
                        placeholder={placeholder}
                        value={searchTerm}
                        onChange={
                            event =>
                                onSearchChange(
                                    event.target.value
                                )
                        }
                        className="w-full rounded-[1.5rem] border border-gray-100 bg-gray-50/50 py-4 pl-14 pr-6 font-medium text-gray-700 outline-none transition-all duration-300 placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    />

                </div>


                {/* Filter */}

                {showFilter && (
                    <div className="group relative min-w-[15rem]">

                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5">

                            <Filter
                                className="size-5 text-gray-400 transition-colors group-focus-within:text-emerald-500"
                            />

                        </div>


                        <select
                            value={selectedFilter}
                            onChange={
                                event =>
                                    onFilterChange(
                                        event.target.value
                                    )
                            }
                            className="w-full cursor-pointer appearance-none rounded-[1.5rem] border border-gray-100 bg-gray-50/50 bg-none py-4 pl-14 pr-12 font-bold text-gray-700 outline-none transition-all duration-300 [background-image:none] focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                        >

                            <option value="all">
                                {filterLabel}
                            </option>


                            {
                                filterOptions.map(
                                    option => (

                                        <option
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </option>

                                    )
                                )
                            }

                        </select>


                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-5">

                            <ChevronDown
                                className="size-5 text-gray-400 transition-colors group-hover:text-emerald-500"
                            />

                        </div>

                    </div>
                )}

            </div>

        </div>
    );
}